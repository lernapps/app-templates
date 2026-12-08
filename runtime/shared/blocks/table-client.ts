// A table wider than its box, in the browser (lernapps/apps#417): the box (.block-table) scrolls sideways; here its
// frame (.block-table-frame) gets the classes that show the note "seitlich wischen" above it and a shadow at each edge
// where the table goes on (blocks.css), while the table is wider than its box: on a phone turned or a window made
// wider they go. For every archetype with blocks: the explainer and the quiz call it on their page, the explainer
// again on a generated task. Without JavaScript the box scrolls as it is.

/** The class of a frame whose table is wider than its box. */
export const WIDE_TABLE = "block-table-wide";

/** Shows the note and the shadows of each table in `root` that is wider than its box, and keeps them so. */
export function watchTables(root: ParentNode): void {
  const boxes = [...root.querySelectorAll<HTMLElement>(".block-table-frame .block-table")];
  if (boxes.length === 0) return;
  const update = (box: HTMLElement) => {
    const frame = box.closest<HTMLElement>(".block-table-frame");
    if (!frame) return;
    // a pixel of rounding is no overflow
    const hidden = box.scrollWidth - box.clientWidth;
    const wide = hidden > 1;
    frame.classList.toggle(WIDE_TABLE, wide);
    frame.classList.toggle("block-table-scrolled", wide && box.scrollLeft > 1);
    frame.classList.toggle("block-table-end", wide && box.scrollLeft >= hidden - 1);
    const more = frame.querySelector<HTMLElement>(":scope > .block-table-more");
    if (more) more.hidden = !wide;
  };
  for (const box of boxes) {
    update(box);
    box.addEventListener("scroll", () => update(box), { passive: true });
  }
  if (typeof ResizeObserver === "undefined") return;
  // the box changes with the window, the table with its content (a formula, a font loaded late)
  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const box = (entry.target as HTMLElement).closest<HTMLElement>(".block-table");
      if (box) update(box);
    }
  });
  for (const box of boxes) {
    observer.observe(box);
    const table = box.querySelector("table");
    if (table) observer.observe(table);
  }
}
