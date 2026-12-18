# Bulk IBAN Validator

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Fast Node bulk IBAN checksum validator. One pass over the raw input
buffer: spaces stripped, a-z uppercased, the pattern and length checked
per character, and the ISO 13616 mod-97 accumulated over the rearranged
IBAN as characters arrive (positions 4.. first, the first four at the
end). Answers are written into a preallocated buffer as
`<CC> VALID` / `<CC> INVALID`, with `XX` when fewer than two leading
ASCII letters are present. Reads `/input/<id>.in`, writes
`/output/<id>.out`.

## Run it

```sh
node main.ts
```
