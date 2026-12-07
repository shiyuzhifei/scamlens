# Devpost submission copy — ScamLens (SafeSpace Hacks 2026)

## Elevator pitch (the one-liner Devpost asks for)

> Paste a suspicious message and get a plain-language explanation of what it is trying to do — with the risky parts highlighted and the next safe step for each.

## Inspiration

Security advice is written for people who already understand security. The people who get
hurt most — an older relative, a first-job worker, someone who just got their first phone —
are handed a warning like "watch out for phishing" and a link, and then blamed for clicking.

We wanted the same message to explain itself. Not *"this is a scam"* but *"it is asking for a
code; a code is the last lock on your account; never share one, not even with 'the bank'."*

## What it does

ScamLens takes any pasted message and returns:

1. **A 0–100 risk score** in four levels, from "low signal" to "critical".
2. **What the message wants** — money, account takeover, a fake page, a reply.
3. **Why it looks wrong** — every detected signal, with the exact quoted fragment, the reason
   it matters, and the counter-action in one line.
4. **A link autopsy** — shortened URLs, raw IPs, punycode look-alikes, risky TLDs, brand
   names living on foreign domains, stacked-hyphen throwaway hosts.
5. **The message, marked up** — risky phrases highlighted in context, so the user can see the
   pattern rather than take our word for it.
6. **Next steps** that change with what was found: codes → reset + 2FA; money → call the bank
   in the first hour; impersonation → verify through the official app.

Everything runs in the browser. Nothing is uploaded, stored or logged — which matters,
because the safest thing to do with a scam message is exactly what people are told not to do:
paste it somewhere.

## How we built it

Vanilla JavaScript, one self-contained `index.html`, no frameworks and no build step. The
engine is 14 weighted heuristics (payment pressure, credential requests, urgency, threats,
prizes, impersonation, channel switching, secrecy, fake jobs, reply bait, shouting) plus a
URL analyser that decomposes the host rather than trusting the display text.

The design constraint that shaped everything: **explain, don't score**. A number alone tells
someone what to think; a quoted fragment plus a reason teaches them what to look for next time.

## Challenges

- **False confidence.** A clean score is dangerous. We added explicit copy in every clean
  result: "absence of patterns is not proof of safety."
- **Grading urgency.** Nearly every scam says "urgent". The scoring had to let a single weak
  signal stay quiet while a combination (money + code + urgency) escalates hard.
- **Accessibility.** Plain language, keyboard-first, high contrast, and no jargon — the
  audience includes people who do not know what "phishing" means.

## Accomplishments we're proud of

- A complete, working, offline tool in a single file a grandmother could be sent by email.
- Explanations that read like a person, not a rule engine.
- Zero data collection — the privacy story *is* the product story.

## What we learned

Detection is the easy half. The hard half is making someone who is already panicking stop for
ten seconds. Every design decision that worked was about slowing the reader down: quoting
their own message back to them, naming the intent, and giving one concrete next action.

## What's next

- Rule packs for Chinese, Spanish and Hindi + a language detector.
- A browser extension: right-click any message → explain.
- Export a "show this to my mum" card with the score and the three things to do.
- Optional on-device model for messages that match no rule but still read wrong.

## Built with

`javascript` · `html` · `css` · `no dependencies` · `offline-first`

## Try it

- Live demo: **TODO — needs hosting** (`index.html` runs locally today)
- Source: **TODO — needs a public repo**

## Disclosure

Built during the event window with an AI coding agent (DeepSeek Harness) as pair programmer.
No template, no starter repo, no code from a previous hackathon.
