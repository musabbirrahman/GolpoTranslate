# GolpoTranslate

An adaptive AI literary translation studio — translating English stories and novels into natural, expressive Bangla while preserving the author's unique literary voice.

**Status: in progress — not live, no public deployment yet.**

## What it does

- Project workspace for translating a story or novel into Bangla, chunk by chunk, with paragraph alignment between source and translation.
- Terminology memory: names and key terms stay consistent across a whole book.
- Verbatim-span protection and compound-noun boundary handling, so protected phrases and names survive translation intact.
- Verification and editorial panel: review each passage before accepting it.
- Context and memory panel, translation history, and per-project settings.

## First result

Its first published output is শেষ পাতা — O. Henry's *The Last Leaf* in Bangla — Part 1 published on GolpoNeer on 2026-11-13, the first Bangla translation of an English classic there. The translation is published chapter by chapter on GolpoNeer; this repo is the tool that makes it.

## How it's built

- Next.js 15, React 19, TypeScript, Tailwind CSS v4
- Gemini API (`@google/genai`)
- Built in Google AI Studio

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

It needs a Gemini API key — see `.env.example` (`GEMINI_API_KEY`).

## Work with me

No calls, no meetings. The whole job runs in writing.

- Email: musabbirrahman.dev@gmail.com
- Portfolio: https://musabbirrahman.vercel.app
- GolpoNeer: https://golponeer.com
