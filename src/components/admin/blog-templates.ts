/**
 * Starting points for a new article. Each fills the editor with a proven
 * outline written as instructions, so a first-time writer only replaces the
 * guidance with their own words.
 */
import type { BlogCategory } from "@/data/blog";

export type BlogTemplate = {
  id: string;
  name: string;
  description: string;
  category?: BlogCategory;
  dek?: string;
  body: string;
};

export const BLOG_TEMPLATES: BlogTemplate[] = [
  {
    id: "how-to",
    name: "How-to guide",
    description: "Walk a facility manager through solving one problem, step by step.",
    category: "facility-operations",
    dek: "A practical, step-by-step guide for facility teams.",
    body: `Open with the problem your reader faces, in their words, and why it matters now. Two or three short sentences.

:::takeaways Key takeaways
- The single most important point
- A second point a busy reader should remember
- The action you recommend
:::

## Why this matters

Explain the risk or cost of getting it wrong.

## Step by step

1. **First step** — What to do and why.
2. **Second step** — What to do and why.
3. **Third step** — What to do and why.

:::tip Pro tip
Share one thing only an experienced crew would know.
:::

## Common mistakes to avoid

- Mistake and why it hurts
- Mistake and why it hurts

[[cta]]

## How RAS helps

Connect the advice to the RAS service that delivers it, with a link.
`,
  },
  {
    id: "project",
    name: "Project spotlight",
    description: "Show a completed job: the challenge, the approach and the result.",
    dek: "How the RAS team delivered under real-world constraints.",
    body: `Set the scene in two sentences: the type of facility, what was at stake and the deadline. (Keep the client anonymous unless they approved naming them.)

:::stats
48 hrs | From call to crew on site
0 | Lost-time incidents
3 | Trades coordinated
:::

## The challenge

What made this job hard: access, schedule, safety, operations that couldn't stop.

## Our approach

Describe the plan and the crews, equipment and safety measures involved.

![Describe the photo](/images/field/crew-briefing-sunrise.jpg "Caption: what the photo shows")

## The result

The outcome in plain numbers: time saved, downtime avoided, issues found.

> Add a short quote from the site lead or the customer.
> — Name, title

[[cta]]
`,
  },
  {
    id: "insight",
    name: "Industry insight",
    description: "Explain a regulation, trend or cost decision owners are facing.",
    category: "safety-compliance",
    dek: "What owners and facility managers need to know, and what to do next.",
    body: `Lead with the change or trend and who it affects.

:::takeaways What you need to know
- What changed
- Who it affects
- What to do before the deadline
:::

## What's changing

Explain it simply. Link to the official source.

## What it means for your facility

Translate it into cost, risk and schedule.

| Option | Upfront cost | Risk |
|---|---|---|
| Do nothing | Low | High |
| Plan ahead | Moderate | Low |

## What to do next

- [ ] First action
- [ ] Second action

[[cta]]
`,
  },
  {
    id: "news",
    name: "Company news",
    description: "Announce a new office, certification, hire or milestone.",
    category: "company",
    body: `Say what happened in one sentence, then why it matters to customers.

## The details

Who, what, where and when.

## What this means for customers

Faster response, more capacity, a new capability: be specific.

> Add a short quote from leadership.
> — Name, title

[[cta]]
`,
  },
  {
    id: "faq",
    name: "Questions & answers",
    description: "Answer the questions prospects ask most about one service.",
    dek: "Straight answers to the questions we hear most.",
    body: `Introduce the topic and who these answers are for.

## What does the service include?

Answer in two or three sentences.

## How quickly can a crew be on site?

Answer in two or three sentences.

## How is pricing handled?

Answer in two or three sentences.

## What do you need from us to get started?

- Item
- Item

[[cta]]
`,
  },
  {
    id: "checklist",
    name: "Checklist",
    description: "A printable checklist readers save and come back to.",
    category: "facility-operations",
    dek: "A checklist your team can use this week.",
    body: `Explain when to use this checklist and what it prevents.

## Before you start

- [ ] Item
- [ ] Item

## During the work

- [ ] Item
- [ ] Item

## Afterwards

- [ ] Item
- [ ] Item

:::warning Safety first
Note the one safety step that must never be skipped.
:::

[[cta]]
`,
  },
];
