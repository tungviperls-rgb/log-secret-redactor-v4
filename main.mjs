import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

// Log secret redactor.
//
// The brief applies three regex replacements in order (keys, then emails,
// then cards), each on the text the previous pass produced. Two of the
// three patterns are cheap for the regex engine as written, because it
// can scan for a literal or a digit run; the email pattern is not: it
// starts with a greedy character class, so the engine retries it at
// almost every word character and backtracks through every long token
// that turns out to hold no '@'. So:
//
//   * Keys: the pattern itself, /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g.
//   * Emails: search only for the part from the '@' on,
//     /@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, which the engine can find by
//     scanning for '@'. For each candidate '@' in order, the local part
//     of a match using it is forced: the whole run of local characters
//     ending just before the '@', bounded below by where the previous
//     email match ended (the regex search resumes there). If that run is
//     empty the '@' starts no email and the search moves past it. The
//     first '@' that yields a match gives the leftmost email, exactly as
//     the full pattern does: any match using a later '@' starts after
//     this one, because a local part cannot contain '@'.
//   * Cards: the pattern itself, with the four digit groups written out.
//
// Working on the latin1 view of the bytes keeps every non-ASCII byte
// untouched: all pattern characters are ASCII, and bytes >= 128 belong
// to none of the classes and are non-word characters, just as the
// decoded characters are.

// Email local-part characters: [A-Za-z0-9._%+-]
const LOCAL = new Uint8Array(256);
for (let c = 0; c < 256; c++) {
  const alnum = (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
  LOCAL[c] = alnum || c === 46 || c === 95 || c === 37 || c === 43 || c === 45 ? 1 : 0;
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const names = readdirSync(inDir);
const name = names.find((x) => x.endsWith('.in')) ?? names[0];
const buf = readFileSync(inDir + '/' + name);
const original = buf.toString('latin1');

// Pass 1: keys. Every key contains "k_", so a memchr gate skips the
// regex scan entirely on logs with no key-shaped text.
let s = original;
if (s.indexOf('k_') !== -1) s = s.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');

// Pass 2: emails, anchored at '@'.
if (s.indexOf('@') !== -1) {
  const domain = /@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  let out = '';
  let last = 0; // start of the not-yet-copied text
  let floor = 0; // end of the previous email match
  let m;
  while ((m = domain.exec(s)) !== null) {
    const at = m.index;
    let l = at;
    while (l > floor && LOCAL[s.charCodeAt(l - 1)]) l--;
    if (l < at) {
      const e = domain.lastIndex; // end of the domain match
      // Rope concatenation: V8 defers copying the slices until the card
      // pass flattens the string, which beats collecting parts and
      // joining them when matches are dense.
      out += s.slice(last, l) + '[EMAIL]';
      last = e;
      floor = e;
    } else {
      domain.lastIndex = at + 1;
    }
  }
  if (last !== 0) s = out + s.slice(last);
}

// Pass 3: cards.
s = s.replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[CARD]');

const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
if (s === original) writeFileSync(outDir + '/' + outName, buf);
else writeFileSync(outDir + '/' + outName, s, 'latin1');
