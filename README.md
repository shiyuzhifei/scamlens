# ScamLens

**Understand a suspicious message — before you click.**

Paste a text, email or DM. ScamLens explains what the message is trying to get from you, in
plain language, and tells you what to do next. It runs entirely in your browser: no server,
no account, no upload, no analytics.

Built for **SafeSpace Hacks (December 2026)**.

## Why

Security advice is written for people who already understand security. The people who get
hurt most — older relatives, first-job workers, new phone owners — are handed warnings like
"be careful of phishing" and a link.

ScamLens flips it: paste the message, get the reasoning. Not "this is phishing" but
*"it asks for a code — a code is the last lock on your account — never share it, not with
'support', not with family."*

## What it does

- **Risk score (0–100)** with four levels: low signal → suspicious → high risk → critical.
- **Intent, not just verdict** — "get money out of you", "take over an account",
  "get you onto a fake page".
- **Per-signal explanation** — what was detected, the quoted fragment, why it matters, what to do.
- **Link autopsy** — shortened links, raw IPs, punycode, high-risk TLDs, brands on foreign
  domains, stacked hyphens.
- **Marked-up message** — the risky phrases highlighted in the original text.
- **Next steps** that adapt to what was found (codes vs. payment vs. impersonation).

## How it works

14 weighted heuristics (payment pressure, credential asks, urgency, threats, prizes,
impersonation, channel switching, secrecy, fake jobs, reply bait, shouting) plus a URL
analyser. Everything is client-side vanilla JavaScript — no build step, no dependency, no
network call.

```
index.html   ~15 KB, self-contained
```

## Run it

Open `index.html` in any modern browser. That's it. Works offline.

## Honest limits

- It is a second opinion, not a verdict. A clean score does not make a message safe.
- Patterns are English-first. Chinese / Spanish / other-language scams will score lower
  until the rule packs are translated (next step).
- Heuristics can be evaded by careful scammers; this is designed for the common case that
  actually reaches people.

## Next

- Translate rule packs (zh, es, hi) and add a language detector.
- Browser extension: right-click a message → explain.
- Local model fallback for messages that match no rule but still read wrong.
- Shareable "explain this to my mum" card export.

## Disclosure

Built during the event window with an AI coding agent (DeepSeek Harness) doing pair
programming: rule design, UI and copy were iterated with the agent; the human reviewed and
tested every behaviour. No code was carried over from a previous project.
