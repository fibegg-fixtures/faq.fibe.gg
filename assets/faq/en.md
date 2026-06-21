<!--
  Fibe FAQ — English.
  Edit questions & answers here. Each "## " heading is a question; everything
  under it (until the next "## ") is the answer. Markdown supported: paragraphs,
  - bullet lists, "### " subheadings, **bold**, `code`, and [links](https://example.com/).
  Order on the page = order here. Mirror changes in uk.md for the Ukrainian site.
-->

## What is Fibe ?

It's a new way to build software which scales with experience:

1. Describe your idea in a chat

2. Wait for AI to build it

3. Visit a URL to check results

4. Repeat

## What is Fibe under the hood ?

It's a docker compose orchestrator with git and LLM agents as first-class citizens:

1. Define your application as a `docker-compose.yml` file

2. Add metadata to the `docker-compose.yml` (on your own, or using our [llms.txt](https://whats.fibe.gg/llms.txt))

3. Deploy Playground (docker compose project) to a VM — your own or Fibe-managed — using Fibe CLI or UI

4. Start creating Playgrounds for every teammate or per-feature

5. Bring your own LLM

## Who is Fibe for ?

Practically anyone. See [why.fibe.gg](https://why.fibe.gg/) for more details

We are in the process of development of dedicated pages for different roles:

- Founders / CTO / VPoE, Engineering Managers — [ai-native.fibe.gg](https://ai-native.fibe.gg)
- LLM researchers — TBD
- Domain Experts — TBD
- Plugins / Extensions developers — TBD

## How Fibe compares to X ?

Fibe has no public competitors as of today.
There are many products that may look similar, achieving the same results.

Surely, there are many ways software could be developed.
One of them is to use [esoteric programming languages](https://en.wikipedia.org/wiki/Brainfuck) hosted on a home router.

But none of them offer the following (especially, together):

- Bring your own servers and LLM
- Pay per server, flat. Even if it's an [AMD EPYC 9965](https://en.wikipedia.org/wiki/Epyc) (192c/384t) and hundreds of your team members use it
- Use regular docker-compose.yml to deploy real environments - no Kubernetes, no CloudFormation, no gitops
- Let non-developers make an impact - less user stories and bug reports, more product changes
- Securely control your environments from mobile - test, debug, develop

## Limitations and tradeoffs

Fibe is the best tool for software development. It's not aimed for operations.

Fibe manages docker compose and docker compose only works on a single server.
It makes a lot of things much simpler and straightforward.
But it becomes non-trivial to scale your application horizontally.

We have plans to add seamless horizontal scaling to Fibe in the future, but this is not a priority.

First, Fibe is designed for **development**, and for **operations** we recommend deploying to cloud providers like [Scaleway](https://www.scaleway.com/en/) or [Hetzner](https://www.hetzner.com/).

Second, you could be surprised [how far](https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/) a modern server may take you.


## How do I get started ?

Fibe is currently in closed beta.

- **Subscribe** at [when.fibe.gg](https://when.fibe.gg/) for the latest news.
- **Request early access** by emailing [beta@fibe.gg](mailto:beta@fibe.gg?subject=Beta%20access%20request).


## How do I get technical support ?

Fibe may be complicated at times.

### Community support

- See our [documentation](https://whats.fibe.gg/)
- Open an issue or a discussion on [Github](https://github.com/fibegg)
- Ask us at [support@fibe.gg](mailto:support@fibe.gg?subject=Fibe%20support)
- Join our [Slack](https://fibegg.slack.com) with this [invitation](https://join.slack.com/t/fibegg/shared_invite/zt-3vzo94t40-mN6zpnVdwBMkww8_Qdq0Yg)

### Enterprise support

Send a message at [enterprise@fibe.gg](mailto:support@fibe.gg?subject=Fibe%20support) — we support different tiers from 2 hours per month to forward-deployed engineers

## What other resources about Fibe exist ?

- [why.fibe.gg](https://why.fibe.gg/)
- [whats.fibe.gg](https://whats.fibe.gg/)
- [where.fibe.gg](https://where.fibe.gg/)
- [when.fibe.gg](https://when.fibe.gg/)
- [blog.fibe.gg](https://blog.fibe.gg/)
- [faq.fibe.gg](https://faq.fibe.gg/)
- [github.com/fibegg](https://github.com/fibegg)
