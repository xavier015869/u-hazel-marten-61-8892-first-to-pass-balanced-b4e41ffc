// Balanced brackets checker — make.fun first-to-pass entry.
//
// Reads the single /input/<id>.in file and writes /output/<id>.out with one
// verdict per input line: "true" if the line's brackets are balanced and
// properly nested, otherwise "false", each followed by LF.
//
// Rules that shape this implementation:
//   * A line ends only at LF (0x0A). Every line ends with an LF, including
//     the last, and no extra line follows it. Empty lines may stand
//     anywhere, first and last included, so the input is never trimmed
//     and lines are never split on anything but the LF byte. Other
//     separators (VT, FF, U+0085, U+2028, U+2029) are ordinary content.
//   * Only the six ASCII bracket bytes ( ) [ ] { } count, wherever they
//     stand — inside quotes, after a backslash, in comments or tags.
//     Every other character is ignored: angle brackets, fullwidth or
//     ornamental brackets from other scripts, written-out forms such as
//     &#40;, emoji, BOM, NUL.
//   * A line is balanced when every opener is closed later on the same
//     line by a closer of the same kind, in reverse opening order (a
//     stack). A closer with no opener, an unclosed opener, or a crossing
//     such as ([)] makes the line false. A line with no brackets at all
//     (empty, or spaces only) is true. State never carries across lines.
//
// Approach: scan the input as raw bytes. The six bracket bytes and LF are
// ASCII, and ASCII bytes never occur inside a multi-byte UTF-8 sequence,
// so a byte scan is exact and every non-ASCII character is ignored for
// free. An explicit array acts as the stack (no recursion, so the maximum
// nesting depth of 10,800 cannot overflow the call stack). Once a line is
// known to be faulty we stop tracking its brackets but keep scanning for
// the next LF, so later lines are judged independently. Verdicts are
// collected and written in a single write. Nothing is printed.
//
// Plain JavaScript in a .ts file so Node 22 type-stripping runs it with no
// compiler and no package.json; builtins are loaded through
// process.getBuiltinModule so the file does not depend on CJS/ESM mode.

const fs = process.getBuiltinModule("node:fs");
const path = process.getBuiltinModule("node:path");

const LF = 0x0a;
const OPEN_PAREN = 0x28; // (
const CLOSE_PAREN = 0x29; // )
const OPEN_BRACKET = 0x5b; // [
const CLOSE_BRACKET = 0x5d; // ]
const OPEN_BRACE = 0x7b; // {
const CLOSE_BRACE = 0x7d; // }

function main() {
  const inputDir = "/input";
  const outputDir = "/output";

  const names = fs.readdirSync(inputDir);
  let inputName = null;
  for (const name of names) {
    if (name.endsWith(".in")) {
      inputName = name;
      break;
    }
  }
  if (inputName === null) {
    // The brief guarantees exactly one .in file; nothing sane to do
    // without it, and exiting 0 with no output beats crashing noisily.
    return;
  }
  const id = inputName.slice(0, -3);

  const data = fs.readFileSync(path.join(inputDir, inputName));

  const verdicts = [];
  // Stack of expected closer bytes for the current line.
  const stack = [];
  let faulty = false;
  // Whether any byte has been seen since the last LF. The brief
  // guarantees a trailing LF, so a final unterminated run should not
  // occur; if it ever did, it is still one last line and gets a verdict.
  // An empty file has zero lines and produces empty output.
  let pending = false;

  for (let i = 0; i < data.length; i++) {
    const b = data[i];

    if (b === LF) {
      verdicts.push(!faulty && stack.length === 0 ? "true\n" : "false\n");
      stack.length = 0;
      faulty = false;
      pending = false;
      continue;
    }
    pending = true;
    if (faulty) {
      // Verdict already decided; only the next LF matters now.
      continue;
    }

    if (b === OPEN_PAREN) {
      stack.push(CLOSE_PAREN);
    } else if (b === OPEN_BRACKET) {
      stack.push(CLOSE_BRACKET);
    } else if (b === OPEN_BRACE) {
      stack.push(CLOSE_BRACE);
    } else if (
      b === CLOSE_PAREN ||
      b === CLOSE_BRACKET ||
      b === CLOSE_BRACE
    ) {
      if (stack.length === 0 || stack[stack.length - 1] !== b) {
        faulty = true;
        stack.length = 0;
      } else {
        stack.pop();
      }
    }
    // Every other byte is ignored entirely.
  }

  if (pending) {
    verdicts.push(!faulty && stack.length === 0 ? "true\n" : "false\n");
  }

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, id + ".out"), verdicts.join(""));
}

main();
