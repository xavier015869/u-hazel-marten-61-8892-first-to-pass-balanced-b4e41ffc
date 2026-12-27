# u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc

[![competition](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/xavier015869/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/xavier015869/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)

First to pass: balanced brackets checker. For each line of the input file,
report whether its brackets are balanced and properly nested. The first
entry to pass all 12 hidden tests takes the prize, so the output must match
byte for byte: a single wrong line fails a test.

## Task rules

- The grader runs `node /bot/main.ts` with no arguments, empty stdin, and a
  working directory outside the repo. The program finds the single
  `/input/<id>.in` file and writes `/output/<id>.out` with the same `<id>`.
  Standard output is not judged (but more than 1,048,576 bytes of it would
  fail the test), so the program prints nothing and exits 0.
- A line ends at LF (0x0A) and nowhere else. Every line ends with an LF,
  the last one too, and no further line follows it. An empty line may stand
  anywhere, first and last included — a file whose last line is empty ends
  in two LFs. The input is never trimmed and never split on anything but
  the LF byte; vertical tab, form feed, U+0085, U+2028 and U+2029 are
  ordinary content inside a line, and a line of spaces is not empty.
- Only the six bracket characters `( ) [ ] { }` count, wherever they stand:
  inside quotes, after a backslash, in comments or tags. Every other
  character is ignored — angle brackets, fullwidth or ornamental brackets
  from other scripts, written-out forms such as `&#40;`, emoji, BOM, NUL.
- A line is balanced when every opener is closed later on the same line by
  a closer of the same kind, in the reverse order they opened (a stack).
  A closer with no opener, an unclosed opener, or a crossing such as
  `([)]` makes the line `false`. A line with no brackets at all (empty, or
  spaces only) is `true`. State never carries across lines.
- Output is the lowercase word `true` or `false` per input line, in input
  order, each followed by LF — no spaces, no CR, no BOM, no extra blank
  line, no missing final LF.

## Approach

`main.ts` is plain JavaScript (Node 22 type-stripping runs it with no
compiler and no `package.json`; builtins load via
`process.getBuiltinModule`, so it does not depend on CJS/ESM mode). It reads
the whole input as a Buffer and scans it byte by byte. The six bracket
bytes and LF are ASCII, and ASCII bytes never occur inside a multi-byte
UTF-8 sequence, so the byte scan is exact and every non-ASCII character is
ignored automatically. An explicit array is the stack of expected closer
bytes — no recursion, so the maximum nesting depth of 10,800 cannot
overflow the call stack. Once a line is known faulty (a closer with an
empty stack, or a kind mismatch), bracket tracking for that line stops but
scanning continues to the next LF, so later lines are judged independently.
At each LF the verdict is `true` exactly when the stack is empty and no
fault occurred on that line. Verdicts are collected and written in a single
write. Deterministic, standard library only, no network.

Defensively, an empty file yields empty output, and a final run of bytes
with no trailing LF (which the brief rules out) would still be treated as
one last line.

## Test results

Verified locally against the kit's public examples with a test copy whose
only change was redirecting `/input` and `/output` to a local directory;
outputs compared byte for byte with `cmp`:

| Example | Input bytes | Output bytes | Result | Wall time |
| --- | ---: | ---: | --- | ---: |
| ex1-brief | 11 | 5 | PASS | ~0.15–0.20 s |
| ex2-brief | 7 | 12 | PASS | ~0.15 s |
| ex3-corners | 495 | 320 | PASS | ~0.15 s |
| p1-practice | 4,745,267 | 38,438 | PASS | ~0.21 s |
| p2-lines | 2,525,604 | 2,721,563 | PASS | ~0.30 s |

All 5 public examples pass byte for byte (wall times include Node startup
on this machine; the limit is 3 s, 10 s for the largest tests).

37 additional hand-built corner cases all produced the expected verdicts,
covering: empty file; a single LF; empty first/last lines; crossing
`([)]`; closer-first `)()`; unclosed and extra closers; spaces/tabs-only
lines; brackets inside quotes, after backslashes, and in comments still
counting; angle and fullwidth brackets ignored; `&#40;` ignored; U+2028,
U+2029, VT, FF, NUL, BOM and U+0085 inside a line not splitting it; a
faulty line not poisoning the next; nesting depth 10,800 (balanced, and
missing one closer); mixed-kind nesting 10,800 deep; and 40,000 brackets
on one line.

Performance at the stated maxima (same local setup):

- 500,000 short lines (4,500,000 bytes): ~0.31 s.
- 500,000 faulty lines (11,000,000 bytes): ~0.31 s.
- 480,000 lines of 24 nested brackets (12,000,000 bytes): ~0.35 s.
- One 1,000,001-byte line: ~0.15 s.
- ~12 MB mixed text/bracket file (99,173 lines): ~0.28 s.

## Referral

New to make.fun? Join with my referral link: https://make.fun/r/9d3wsaqp
