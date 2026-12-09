# ScamLens

Paste a suspicious message. Get the reason it is suspicious, the phrase that gave it away, and the one thing to do next.

**Live:** https://shiyuzhifei.github.io/scamlens/
**Tests:** https://shiyuzhifei.github.io/scamlens/tests.html

## Why

Security advice is written by people who already understand security, for people who do not. "Watch out for phishing" is not actionable at 9pm when a text says your account closes in 24 hours.

ScamLens takes the other approach. Instead of a verdict, it returns the evidence: this sentence asks for the code, this link is a disposable host pretending to be a bank, this deadline is there to stop you checking.

## What it does

- **Score 0–100**, four levels, from low signal to critical.
- **Intent** — what the message is after: money, an account, a fake page, a reply.
- **Signals** — every match with the quoted phrase, why it matters, and the counter-move.
- **Link autopsy** — shorteners, raw IPs, punycode, cheap TLDs, brands on foreign domains, stacked hyphens.
- **The message, marked up** — risky phrases highlighted in context.
- **Next steps** that change with what was found.

## Files

```
index.html   the interface
engine.js    11 weighted rules + URL analyser (no DOM)
tests.html   15-case regression suite, runs in the browser
```

No build step, no dependencies, no network calls. Open `index.html` or use the live link.

## Tests

15 cases: 7 scams, 2 borderline, 6 ordinary messages. The suite asserts a band per case and prints the pass count. It runs against the same `engine.js` the app uses, so a rule tweak that breaks a case shows up immediately.

Why it exists: an unbalanced bracket in one regex silently broke the whole script. The page rendered, the button did nothing, and there was no error in the console. The suite is the answer to that class of bug.

## Limits

English-first rules. A Chinese or Spanish scam will score low — not because it is safe, but because the patterns are not written yet. A clean score is a prompt to look closer, not proof of safety.

## Next

Language packs, a browser extension, and a printable "show this to my mum" card with the score, the three actions and no jargon.
