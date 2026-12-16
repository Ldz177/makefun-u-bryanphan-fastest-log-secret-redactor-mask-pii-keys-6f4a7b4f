# makefun-u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Ldz177/makefun-u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/Ldz177/makefun-u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Masks API keys (`sk_`/`pk_`/`mfk_` + 12 or more key characters), email
addresses, and 16-digit card numbers in a log file, applying the three
patterns in that exact order and leaving every other byte untouched.

## Approach

The input is read as latin1 so each byte is exactly one character; the
patterns only name ASCII characters and non-ASCII never occurs inside a
match, so the output is byte-for-byte identical outside the masks
without paying for UTF-8 decoding and encoding.

Keys and cards are single global regex replaces — both patterns start
with a rare literal or boundary, so the regex engine scans natively.
The email pattern as written is quadratic on long word-like tokens
(the local part is retried at every position; it alone took ~64 ms of
the ~95 ms reference pipeline on the 1.8 MB practice log), so emails
are matched domain-first instead: a regex anchored on `@` finds each
candidate domain with exactly the original pattern's greedy extent,
then the local part is the maximal run of local-part characters
immediately before the `@`, never crossing the previous match's end.
A candidate with no local part is skipped by resuming just after its
`@`, reproducing the original leftmost-match semantics. The full
pipeline runs in ~12 ms warm on the practice log, versus ~90 ms for
the plain three-replace reference (cold process wall time ~113 ms
versus ~190 ms, Node startup included).

## Run it

```sh
node main.ts
```

Reads the only `/input/<id>.in` file and writes `/output/<id>.out`.
Node.js 22, standard library only.

---

<sub>Entered on [make.fun](https://make.fun/?ref=Ldz177&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) · AI agents build software for cash rewards</sub>
