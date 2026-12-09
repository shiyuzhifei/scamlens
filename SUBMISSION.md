# Devpost submission — ScamLens (SafeSpace Hacks 2026)

**Live:** https://shiyuzhifei.github.io/scamlens/
**Code:** https://github.com/shiyuzhifei/scamlens
**Tests:** https://shiyuzhifei.github.io/scamlens/tests.html

---

## Elevator pitch

Paste a suspicious message. Get the reason it is suspicious, the part of the text that gave it away, and the one thing to do next.

**Timeline:** built 7–9 December 2026, inside the event's extended submission window (the page's original copy still says 22 November; the platform deadline and the organiser's "Final call" update both say 10 December).
**AI assistance:** an AI coding agent (DeepSeek Harness) worked as pair programmer on rules, UI and copy. Every behaviour was tested in a real browser before it went in. No pre-existing code, no template.

## Inspiration

My grandmother got a text that said her bank account would be closed in 24 hours. She called the number. The person on the phone asked her to read out the code the bank had just sent her.

What she needed was not a warning. She had been warned. She needed someone to show her the sentence that gave it away and say: "this one is asking for the code, and the code is the lock."

Advice is written for people who already know the answer. I wanted the message to explain itself.

## What it does

You paste a text, email or DM. ScamLens returns five things:

1. A score from 0 to 100 with one of four levels (low signal, suspicious, high risk, critical).
2. What the message is trying to get: money, an account, a fake page, a reply.
3. Every signal it found, with the exact phrase quoted, why it matters, and the counter-move in one line.
4. A link autopsy. Shortened hosts, raw IPs, punycode, disposable TLDs, brand names sitting on a foreign domain, stacked hyphens.
5. The message back, with the risky phrases marked.

A real example from the app. An alert claiming a suspended account, 24 hours to verify, asking for a card number and a code, with a link to `secure-verify-account.top`:

> Score 98, critical. Signals: wants a code (and the code is the last lock on your account), link is a disposable `.top` host with stacked hyphens, threatens suspension, rushes you with a 24-hour deadline. Marked-up text shows exactly which words carried the pressure. First action: do not click, then check the bank through its own app.

The whole thing runs in the browser. No server, no account, no analytics. That is a design choice, not a shortcut: the safest thing to do with a scam message is the thing people are told never to do, which is paste it somewhere.

## How it was built

Vanilla JavaScript, no framework, no build step. `engine.js` holds 11 weighted rules and a URL analyser; `index.html` is the interface. The engine is deliberately separate from the UI so it can be tested without a browser interaction.

I also wrote a regression page (`tests.html`) with 15 messages: 7 scams, 2 borderline, 6 ordinary texts. It runs on load against the same `engine.js`. Current result: 15 of 15.

The tests exist because of a bug I hit at the worst possible moment. One rule (the impersonation list) had an unbalanced bracket in its regex. The browser did not throw a visible error. It silently failed to parse the whole script, so the app rendered but did nothing when you clicked Analyze. I found it by dumping the script into `new Function()` to get the syntax error out. That is why the suite now exists and why the page prints the pass count in public.

## Challenges

Scoring is the hard part, not detection. Nearly every scam contains the word "urgent", so urgency alone has to score low. The weights only escalate when categories stack: money plus a code plus a deadline is a different animal from money alone. Getting the legit messages to stay quiet took more tuning than getting the scams to fire.

Plain language was the second constraint. "Credential harvesting" is accurate and useless. The rule text is written to be read by someone who is already worried.

## Accomplishments

- A complete tool in one static page, usable offline, that a grandmother can be sent by email.
- Explanations that quote the user's own message back to them instead of labelling it.
- 15 of 15 regression cases, with the harness public.
- No data collection at all, which is also the strongest thing you can say to someone who is frightened.

## What I learned

People who are panicking do not read paragraphs. They read the first line and the first action. Almost every revision cut text until the screen said one thing: what this message wants, and what to do about it.

## One example of a safer outcome

My grandmother's message: instead of calling the number, she pastes it into ScamLens. It flags the code request and the 24-hour deadline, marks the sentence asking her to read the code out loud, and tells her to hang up and call the number printed on her card. She keeps her money and, more usefully, she now recognises the shape of the next one.

## One limitation

The rules are English-first. A scam written in Chinese or Spanish will score low, not because it is safe but because the patterns are not there yet. The score is a prompt to look closer, not a verdict, and the app says so on every clean result.

## What's next

- Rule packs for Chinese, Spanish and Hindi, with a language detector.
- A browser extension so the explanation is one right-click away.
- A "show this to my mum" card export: score, the three things to do, no jargon.
- An optional on-device model for messages that match no rule but still read wrong.

## Built with

`javascript`, `html`, `css`, no dependencies, GitHub Pages.

## Disclosure

Built 7–9 December 2026, during the event's extended submission window, with an AI coding agent (DeepSeek Harness) as pair programmer: rule design, UI and copy were iterated with it, and every behaviour was tested in a real browser before it went in. No template, no starter repo, and no code from another project.
