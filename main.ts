import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const name = readdirSync('/input').find((f) => f.endsWith('.in'));
const buf = readFileSync('/input/' + name);

// Output is at most 11 bytes a line; grow only if empty lines abound.
let out = Buffer.alloc(Math.max(1024, buf.length));
let o = 0;
const VALID = Buffer.from(' VALID\n');
const INVALID = Buffer.from(' INVALID\n');

// Per-line state, reset at each LF. The mod-97 runs over the rearranged
// IBAN: characters from position 4 as they arrive, first four at the end.
let pos = 0;          // non-space characters seen on this line
let ok = true;        // pattern still matches
let rem = 0;          // running mod-97 of positions 4..
let c0 = 88, c1 = 88; // country letters, 'X' until proven A-Z
let firstLetter = false; // separate flag: 'X' itself is a letter
let head = [0, 0, 0, 0];

function finishLine() {
  if (pos < 2) { c0 = 88; c1 = 88; } // fewer than 2 leading letters: XX
  let valid = ok && pos >= 15 && pos <= 34;
  if (valid) {
    let r = rem;
    for (let i = 0; i < 4; i++) {
      const ch = head[i];
      r = ch >= 65 ? (r * 100 + ch - 55) % 97 : (r * 10 + ch - 48) % 97;
    }
    valid = r === 1;
  }
  if (o + 11 > out.length) {
    const bigger = Buffer.alloc(out.length * 2);
    out.copy(bigger);
    out = bigger;
  }
  out[o++] = c0;
  out[o++] = c1;
  const word = valid ? VALID : INVALID;
  word.copy(out, o);
  o += word.length;
  pos = 0; ok = true; rem = 0; c0 = 88; c1 = 88; firstLetter = false;
}

for (let i = 0; i < buf.length; i++) {
  let ch = buf[i];
  if (ch === 10) { finishLine(); continue; }
  if (ch === 32) continue;                    // spaces are stripped
  if (ch >= 97 && ch <= 122) ch -= 32;        // uppercase a-z
  const letter = ch >= 65 && ch <= 90;
  const digit = ch >= 48 && ch <= 57;
  if (pos === 0) { if (letter) { c0 = ch; firstLetter = true; } }
  else if (pos === 1) { if (letter && firstLetter) c1 = ch; else c0 = 88; }
  if (pos < 2) { if (!letter) ok = false; }
  else if (pos < 4) { if (!digit) ok = false; }
  else if (!letter && !digit) ok = false;
  if (pos < 4) head[pos] = ch;
  else if (letter) rem = (rem * 100 + ch - 55) % 97;
  else if (digit) rem = (rem * 10 + ch - 48) % 97;
  pos++;
}
// A final line without its LF still gets an answer; a trailing LF does not
// start a new line, and an empty file has no lines at all.
if (buf.length > 0 && buf[buf.length - 1] !== 10) finishLine();

writeFileSync('/output/' + name.replace(/\.in$/, '.out'), out.subarray(0, o));
