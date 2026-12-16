// Fastest Log Secret Redactor: Mask PII & Keys
//
// Reads the single file in /input, applies the three masking passes in
// order (keys, then emails, then cards), and writes the result to
// /output with the same name but a .out extension.
//
// The text is handled as latin1 so every byte maps to exactly one
// character: all three patterns only name ASCII characters and
// non-ASCII never occurs inside a match, so the output is
// byte-for-byte identical outside the masks without paying for UTF-8
// decoding and encoding.
//
// Pass choices, from benchmarking on the 1.8 MB practice log:
// - Keys and cards are single regex replaces; both patterns start
//   with a rare literal/boundary, so the regex engine scans natively.
// - The email pattern as written is quadratic on long word-like
//   tokens (the local part is retried at every position), so emails
//   are matched domain-first: a regex anchored on "@" finds each
//   candidate domain with exactly the original pattern's greedy
//   extent, then the local part is the maximal run of local-part
//   characters immediately before the "@" (never crossing the end of
//   the previous match). A candidate with no local part is skipped
//   by resuming the search just after its "@", which reproduces the
//   original leftmost-match semantics.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// Characters allowed in an email local part: [A-Za-z0-9._%+-]
const LOCAL = new Uint8Array(256);
for (let c = 48; c <= 57; c++) LOCAL[c] = 1; // 0-9
for (let c = 65; c <= 90; c++) LOCAL[c] = 1; // A-Z
for (let c = 97; c <= 122; c++) LOCAL[c] = 1; // a-z
LOCAL[46] = LOCAL[95] = LOCAL[37] = LOCAL[43] = LOCAL[45] = 1; // . _ % + -

function maskEmails(s) {
  const domain = /@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  let out = "";
  let found = false;
  let last = 0; // end of the previous match; local parts stop here
  let m;
  while ((m = domain.exec(s)) !== null) {
    const at = m.index;
    let start = at;
    while (start > last && LOCAL[s.charCodeAt(start - 1)]) start--;
    if (start === at) {
      // No local part: not an email. Resume after this "@" so a later
      // "@" can still use the text in between as its local part.
      domain.lastIndex = at + 1;
      continue;
    }
    const end = at + m[0].length;
    found = true;
    out += s.slice(last, start) + "[EMAIL]";
    last = end;
  }
  return found ? out + s.slice(last) : s;
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inputDir).find((entry) => entry.endsWith(".in"));
const text = readFileSync(inputDir + "/" + name, "latin1");

const masked = maskEmails(
  text.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, "[KEY]"),
).replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, "[CARD]");

writeFileSync(outputDir + "/" + name.slice(0, -3) + ".out", masked, "latin1");
