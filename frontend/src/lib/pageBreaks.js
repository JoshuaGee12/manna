// Splits a tall report into pages without cutting through a row. All values are
// in the same unit. `breaks` are the heights where a new page may start, in order.
export function splitIntoPages({ height, breaks, firstPage, nextPage }) {
  const pages = [];
  let start = 0;

  while (start < height) {
    const limit = start + (pages.length === 0 ? firstPage : nextPage);
    if (limit >= height) {
      pages.push({ start, end: height });
      break;
    }

    // Something taller than a whole page has to be cut.
    const end = breaks.findLast((y) => y > start && y <= limit) ?? limit;
    pages.push({ start, end });
    start = end;
  }

  return pages;
}
