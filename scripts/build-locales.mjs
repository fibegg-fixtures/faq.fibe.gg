#!/usr/bin/env node
// Generate per-locale static HTML files from template.html + assets/i18n.json.
//
//   template.html             ← source of truth (HTML structure only,
//                                text-less [data-i18n] elements)
//   assets/i18n.json          ← source of truth (text strings, every locale)
//   ───────────────────────────────────────────────────────────────
//   index.html                ← generated (default locale, root)
//   <locale>/index.html       ← generated (every other locale)
//
// Run after editing template.html or assets/i18n.json:
//   $ npm run build:locales
//
// Each non-default locale becomes a sibling folder (e.g. /uk/, /de/).
// The default locale (en) ends up at /index.html.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { parse } from "node-html-parser";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TEMPLATE_PATH = path.join(ROOT, "template.html");
const I18N_PATH = path.join(ROOT, "assets/i18n.json");

const DEFAULT_LOCALE = "en";
const SITE_ORIGIN = "https://faq.fibe.gg";

// --------------------------------------------------------------------------
const lookup = (dict, dottedKey) => {
  const parts = dottedKey.split(".");
  let cur = dict;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
};

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const i18n = JSON.parse(fs.readFileSync(I18N_PATH, "utf8"));
const template = fs.readFileSync(TEMPLATE_PATH, "utf8");

const locales = Object.keys(i18n);
if (!locales.includes(DEFAULT_LOCALE)) {
  console.error(`✗ i18n.json missing required default locale "${DEFAULT_LOCALE}".`);
  process.exit(1);
}

const missingByLocale = {}; // locale -> [missing keys]

// Build a JSON-LD FAQPage block from the localized question/answer pairs so
// each language ships valid, locale-correct structured data for rich results.
const stripTags = (html) =>
  String(html)
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

// ── Minimal markdown → HTML for FAQ answers (trusted, authored content) ──
//    Supports paragraphs, "- " bullet lists, **bold**, `code`, and [links](url).
const mdInline = (s) =>
  s
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, t, u) => `<a href="${u}" rel="noopener">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");

const mdToHtml = (md) => {
  let out = "";
  for (const b of md.trim().split(/\n{2,}/).filter(Boolean)) {
    const lines = b.split("\n");
    const heading = /^(#{3,6})\s+(.+)$/.exec(b.trim());
    if (heading && lines.length === 1) {
      // "### " sub-heading inside an answer ("## " is reserved for questions).
      const level = Math.min(6, heading[1].length + 1); // ### → h4
      out += `<h${level}>${mdInline(heading[2].trim())}</h${level}>`;
    } else if (lines.every((l) => /^\s*-\s+/.test(l))) {
      out += "<ul>" + lines.map((l) => `<li>${mdInline(l.replace(/^\s*-\s+/, ""))}</li>`).join("") + "</ul>";
    } else {
      out += `<p>${mdInline(b.replace(/\n/g, " "))}</p>`;
    }
  }
  return out;
};

// Parse a FAQ markdown file → [{q, a}]. Each "## " heading is a question; the
// content beneath it (until the next "## ") is the answer. A leading HTML
// comment / anything before the first "## " is ignored.
const parseFaqMd = (text) => {
  const items = [];
  for (const part of text.split(/^##[ \t]+/m).slice(1)) {
    const nl = part.indexOf("\n");
    const q = (nl === -1 ? part : part.slice(0, nl)).trim();
    const body = nl === -1 ? "" : part.slice(nl + 1).trim();
    if (q) items.push({ q, a: mdToHtml(body) });
  }
  return items;
};

// FAQ items for a locale: markdown file (assets/faq/<locale>.md) is the source
// of truth; fall back to i18n.json faq.items if the markdown is missing.
const faqItemsFor = (locale, dict) => {
  const mdPath = path.join(ROOT, "assets/faq", `${locale}.md`);
  if (fs.existsSync(mdPath)) return parseFaqMd(fs.readFileSync(mdPath, "utf8"));
  return (Array.isArray(dict?.faq?.items) ? dict.faq.items : []).map((it) => ({
    q: it.q || "",
    a: it.a || "",
  }));
};

const buildFaqJsonLd = (items) => {
  const mainEntity = items.map((it) => ({
    "@type": "Question",
    name: stripTags(it.q || ""),
    acceptedAnswer: { "@type": "Answer", text: stripTags(it.a || "") },
  }));
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity,
  });
};

for (const locale of locales) {
  const dict = i18n[locale];
  if (!dict) continue;
  missingByLocale[locale] = [];

  const root = parse(template, {
    comment: true,
    blockTextElements: { script: true, style: true },
  });

  // 1. Fill every [data-i18n] element with its translation.
  root.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const v = lookup(dict, key);
    if (typeof v === "string") {
      el.set_content(v);
    } else {
      missingByLocale[locale].push(key);
    }
  });

  // 1a. Build the FAQ from assets/faq/<locale>.md (markdown is the source of
  //     truth). Each Q&A becomes a "terminal" <article>: the question is the
  //     command line ($ …); the answer is the output (> …), revealed by the
  //     "Ask" button. The answer stays in the DOM so it works with no JS and
  //     remains available to screen readers / crawlers.
  const items = faqItemsFor(locale, dict);
  // Localized terminal confirm prompt: "> show answer? [y/n]".
  const ask = {
    prompt: esc(dict?.faq?.ask_prompt || "show answer?"),
    yes: esc(dict?.faq?.ask_yes || "y"),
    no: esc(dict?.faq?.ask_no || "n"),
  };
  const faqList = root.querySelector("[data-faq-list]");
  if (faqList) {
    const html = items
      .map(
        (it) => `
        <article class="qterm" data-qterm>
          <div class="qterm__bar" aria-hidden="true">
            <span class="qterm__dots"><i></i><i></i><i></i></span>
            <span class="qterm__name">fibe@faq</span>
          </div>
          <div class="qterm__body">
            <h3 class="qterm__cmd"><span class="qterm__prompt" aria-hidden="true">$</span> <span class="qterm__q">${esc(it.q)}</span><span class="qterm__caret qterm__caret--q" aria-hidden="true"></span></h3>
            <div class="qterm__out">
              <span class="qterm__prompt qterm__prompt--out" aria-hidden="true">&gt;</span>
              <span class="qterm__typed" aria-hidden="true"></span>
              <span class="qterm__confirm"><span class="qterm__ask-label">${ask.prompt}</span> <span class="qterm__keys"><span class="qterm__bracket" aria-hidden="true">[</span><button class="qterm__key qterm__key--y" type="button" data-ask tabindex="-1" aria-label="${ask.prompt}">${ask.yes}</button><span class="qterm__key-sep" aria-hidden="true">/</span><button class="qterm__key qterm__key--n" type="button" data-dismiss aria-hidden="true" tabindex="-1">${ask.no}</button><span class="qterm__bracket" aria-hidden="true">]</span></span><span class="qterm__enter" aria-hidden="true">&#8629;</span></span><span class="qterm__caret qterm__caret--a" aria-hidden="true"></span>
              <div class="qterm__a">${it.a}</div>
            </div>
          </div>
        </article>`
      )
      .join("\n");
    faqList.set_content(html);
  }

  // 1b. Inject the locale-correct FAQPage JSON-LD (from the same items).
  const ld = root.querySelector("script[data-faq-jsonld]");
  if (ld) ld.set_content(buildFaqJsonLd(items));

  // 2. Fill [data-i18n-attr] targets ("attr=key;attr2=key2").
  root.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    const spec = el.getAttribute("data-i18n-attr");
    spec.split(";").forEach((pair) => {
      const eq = pair.indexOf("=");
      if (eq === -1) return;
      const attr = pair.slice(0, eq).trim();
      const key = pair.slice(eq + 1).trim();
      const v = lookup(dict, key);
      if (typeof v === "string") {
        el.setAttribute(attr, v);
      } else {
        missingByLocale[locale].push(`${key} (→ ${attr})`);
      }
    });
  });

  // 3. <html lang="..."> + data-locale.
  const htmlEl = root.querySelector("html");
  if (htmlEl) {
    htmlEl.setAttribute("lang", locale);
    htmlEl.setAttribute("data-locale", locale);
  }

  // 4. <link rel="canonical"> per locale.
  const canonical = root.querySelector('link[rel="canonical"]');
  if (canonical) {
    const href =
      locale === DEFAULT_LOCALE
        ? `${SITE_ORIGIN}/`
        : `${SITE_ORIGIN}/${locale}/`;
    canonical.setAttribute("href", href);
  }

  // 5. Decide output path: default locale → /index.html, others → /<loc>/index.html.
  const outPath =
    locale === DEFAULT_LOCALE
      ? path.join(ROOT, "index.html")
      : path.join(ROOT, locale, "index.html");

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, root.toString(), "utf8");

  console.log(`✓ ${path.relative(ROOT, outPath)} (${locale})`);
}

// Report any missing translations so partial localisation is visible.
let totalMissing = 0;
for (const [loc, missing] of Object.entries(missingByLocale)) {
  if (missing.length === 0) continue;
  totalMissing += missing.length;
  console.log(`\n⚠  Locale "${loc}" missing ${missing.length} keys:`);
  for (const k of missing.slice(0, 10)) console.log(`   - ${k}`);
  if (missing.length > 10) console.log(`   …and ${missing.length - 10} more.`);
}

console.log(
  `\nDone. Source: template.html + assets/i18n.json. ` +
    `Built ${locales.length} locale${locales.length === 1 ? "" : "s"}.` +
    (totalMissing ? ` ${totalMissing} missing keys total.` : "")
);
