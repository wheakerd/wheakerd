// Advance widths of the embedded fonts for characters 32 to 126, in thousandths
// of an em, measured in Chrome. Text inside an SVG image cannot wrap by itself.
const advances = {
  casual: [
    300, 350, 600, 600, 600, 600, 600, 350, 400, 400, 600, 600, 350, 450, 350, 600, 600, 600, 600, 600, 600,
    600, 600, 600, 600, 600, 350, 350, 600, 600, 600, 600, 1050, 650, 600, 600, 650, 550, 550, 650, 650, 500,
    500, 600, 550, 800, 650, 650, 600, 650, 600, 600, 600, 650, 650, 950, 600, 650, 600, 450, 600, 450, 600,
    600, 350, 600, 600, 500, 600, 600, 400, 600, 600, 350, 350, 600, 350, 850, 600, 600, 600, 600, 450, 550,
    500, 600, 600, 800, 600, 600, 550, 550, 300, 550, 600,
  ],
  display: [
    300, 350, 600, 600, 600, 600, 600, 350, 400, 400, 600, 600, 350, 450, 350, 600, 600, 600, 600, 600, 600,
    600, 600, 600, 600, 600, 350, 350, 600, 600, 600, 600, 1050, 650, 600, 600, 650, 550, 550, 650, 650, 500,
    500, 600, 550, 800, 650, 650, 600, 650, 600, 600, 600, 650, 650, 950, 600, 650, 600, 450, 600, 450, 600,
    600, 350, 600, 600, 500, 600, 600, 400, 600, 600, 350, 350, 600, 350, 850, 600, 600, 600, 600, 450, 550,
    500, 600, 600, 800, 600, 600, 550, 550, 300, 550, 600,
  ],
};

export function measure(value, size, font) {
  let width = 0;
  for (const character of value) width += advances[font][character.charCodeAt(0) - 32];
  return (width * size) / 1000;
}

// Breaks text into lines. Words between asterisks are reported as marks, so a
// highlighter stroke can be drawn behind them.
export function layout(value, size, font, limit) {
  const space = measure(" ", size, font);
  const lines = [{ text: "", width: 0, marks: [] }];
  let marked = false;
  for (const word of value.split(" ")) {
    const starts = word.startsWith("*");
    if (starts) marked = true;
    const plain = word.replaceAll("*", "");
    const width = measure(plain, size, font);
    let line = lines.at(-1);
    if (line.text && line.width + space + width > limit) {
      line = { text: "", width: 0, marks: [] };
      lines.push(line);
    }
    const x = line.text ? line.width + space : 0;
    if (marked) {
      const last = line.marks.at(-1);
      const end = x + measure(plain.replace(/[.,;:]$/, ""), size, font);
      if (last && !starts) last.end = end;
      else line.marks.push({ start: x, end });
    }
    line.text += (line.text ? " " : "") + plain;
    line.width = x + width;
    if (word.replace(/[.,;:]$/, "").endsWith("*")) marked = false;
  }
  return lines;
}
