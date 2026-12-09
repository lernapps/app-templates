// The controls of an ordering question in the browser (engine.ts): the learner arranges the entries of a list. Each
// entry has a handle to drag and two buttons to move it up or down; the handle also takes the arrow keys. Dragging
// uses pointer events, so a mouse, a finger and a pen all work, and the buttons are the way for anyone who cannot or
// does not want to drag. All three go through one function, `move`. The entry follows the pointer, a dashed slot shows
// where it lands, and the others glide aside (not with `prefers-reduced-motion`). The list always holds each place
// once; the answer is the place of each entry in it (readAnswer in engine.ts).

/** How far a dragged entry must cover its neighbour before they swap, as a part of the neighbour's height. */
const OVERLAP = 0.35;

/** Texts of the controls: what a screen reader says after a move, and where a changed entry is told to the engine. */
export interface OrderingOptions {
  /** The words for the entry at `place` of `total` (both from 1), for the live region. */
  announce: (item: string, place: number, total: number) => string;
  /** Called after an entry moved to another place, by whichever control. */
  onMove?: (entry: HTMLElement) => void;
}

/** Shows the controls of the ordering list `list` and makes them work; `status` is its live region. */
export function startOrdering(list: HTMLElement, status: HTMLElement, options: OrderingOptions): void {
  // once: a page that starts the same list again (a new run) must not move an entry twice per click
  if (list.dataset["live"] !== undefined) return;
  list.dataset["live"] = "";
  const reduced = list.ownerDocument.defaultView?.matchMedia("(prefers-reduced-motion: reduce)").matches === true;
  const entries = () => [...list.querySelectorAll<HTMLElement>(":scope > li")];
  const name = (entry: HTMLElement) => entry.querySelector(".question-order-text")?.textContent ?? "";
  for (const control of list.querySelectorAll<HTMLElement>("button[hidden]")) control.hidden = false;
  for (const how of list.closest("form")?.querySelectorAll<HTMLElement>(".question-order-how") ?? [])
    how.hidden = false;

  const refresh = () => {
    const all = entries();
    all.forEach((entry, index) => {
      const up = entry.querySelector<HTMLButtonElement>('[data-move="-1"]');
      const down = entry.querySelector<HTMLButtonElement>('[data-move="1"]');
      if (up) up.disabled = index === 0;
      if (down) down.disabled = index === all.length - 1;
    });
  };
  const tell = (entry: HTMLElement) => {
    const all = entries();
    status.textContent = options.announce(name(entry), all.indexOf(entry) + 1, all.length);
  };

  /** Runs a change of the list and lets every other entry glide from its old place to its new one. */
  const glide = (still: HTMLElement | undefined, change: () => void) => {
    const others = entries().filter((entry) => entry !== still);
    const before = new Map(others.map((entry) => [entry, entry.getBoundingClientRect().top]));
    change();
    if (reduced) return;
    for (const entry of others) {
      const distance = (before.get(entry) ?? 0) - entry.getBoundingClientRect().top;
      if (distance === 0) continue;
      entry.style.transition = "none";
      entry.style.transform = `translateY(${distance}px)`;
      entry.getBoundingClientRect(); // lets the browser take the start before the end
      entry.style.transition = "transform 0.18s ease";
      entry.style.transform = "";
    }
  };
  const flash = (entry: HTMLElement) => {
    entry.classList.remove("question-order-moved");
    entry.getBoundingClientRect();
    entry.classList.add("question-order-moved");
  };

  /** The list counts as answered once the learner moved an entry: the order shown first is never the right one. */
  const arranged = (entry: HTMLElement) => {
    list.dataset["arranged"] = "";
    options.onMove?.(entry);
  };

  /** Moves `entry` to the place `to` (from 0), by any of the controls. */
  const move = (entry: HTMLElement, to: number) => {
    const all = entries();
    const target = Math.max(0, Math.min(all.length - 1, to));
    const from = all.indexOf(entry);
    const other = all[target];
    if (target === from || !other) return;
    glide(undefined, () => list.insertBefore(entry, target > from ? other.nextSibling : other));
    refresh();
    tell(entry);
    flash(entry);
    arranged(entry);
  };

  list.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>(".question-move");
    const entry = button?.closest("li");
    if (!button || !entry || button.disabled) return;
    move(entry, entries().indexOf(entry) + Number(button.dataset["move"]));
    // an end of the list disables the button just used: the focus goes to the other one, not to the page's start
    const again = entry.querySelector<HTMLButtonElement>(`[data-move="${button.dataset["move"]}"]`);
    (again?.disabled ? entry.querySelector<HTMLButtonElement>(".question-move:not(:disabled)") : again)?.focus();
  });

  list.addEventListener("keydown", (event) => {
    const handle = (event.target as Element).closest<HTMLButtonElement>(".question-handle");
    const entry = handle?.closest("li");
    if (!handle || !entry || handle.disabled || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
    event.preventDefault();
    move(entry, entries().indexOf(entry) + (event.key === "ArrowUp" ? -1 : 1));
    handle.focus();
  });

  // dragging: the entry follows the pointer; `grab` is where on the entry the pointer took hold of it
  let dragged: HTMLElement | undefined;
  let slot: HTMLElement | undefined;
  let grab = 0;
  let pointerY = 0;
  /** Puts the dragged entry under the pointer and the slot where it lands; returns the entry's middle in the list. */
  const follow = (entry: HTMLElement, marker: HTMLElement): number => {
    const top = Math.max(
      0,
      Math.min(list.offsetHeight - entry.offsetHeight, pointerY - grab - list.getBoundingClientRect().top),
    );
    entry.style.transform = `translateY(${top - entry.offsetTop}px)`;
    marker.style.top = `${entry.offsetTop}px`;
    marker.style.height = `${entry.offsetHeight}px`;
    return top + entry.offsetHeight / 2;
  };

  list.addEventListener("pointerdown", (event) => {
    const handle = (event.target as Element).closest<HTMLButtonElement>(".question-handle");
    const entry = handle?.closest("li");
    if (!handle || !entry || handle.disabled || event.button > 0) return;
    dragged = entry;
    pointerY = event.clientY;
    grab = event.clientY - entry.getBoundingClientRect().top;
    slot = list.ownerDocument.createElement("div");
    slot.className = "question-order-slot";
    slot.setAttribute("aria-hidden", "true");
    list.append(slot);
    entry.style.transition = "none";
    entry.classList.add("question-order-dragging");
    handle.setPointerCapture(event.pointerId);
    follow(entry, slot);
  });

  list.addEventListener("pointermove", (event) => {
    if (!dragged || !slot) return;
    pointerY = event.clientY;
    let middle = follow(dragged, slot);
    let moved = false;
    for (;;) {
      const before = dragged.previousElementSibling as HTMLElement | null;
      const next = dragged.nextElementSibling;
      const after = next instanceof HTMLElement && next.tagName === "LI" ? next : null;
      const entry = dragged;
      if (before && middle < before.offsetTop + before.offsetHeight * (1 - OVERLAP)) {
        glide(entry, () => list.insertBefore(entry, before));
      } else if (after && middle > after.offsetTop + after.offsetHeight * OVERLAP) {
        glide(entry, () => list.insertBefore(entry, after.nextSibling));
      } else break;
      moved = true;
      middle = follow(entry, slot);
    }
    if (moved) {
      refresh();
      arranged(dragged);
    }
  });

  const drop = () => {
    const entry = dragged;
    if (!entry) return;
    dragged = undefined;
    // the entry glides into the slot, which then goes
    entry.style.transition = reduced ? "none" : "transform 0.15s ease";
    entry.style.transform = "";
    slot?.remove();
    entry.classList.remove("question-order-dragging");
    tell(entry);
    flash(entry);
  };
  list.addEventListener("pointerup", drop);
  list.addEventListener("pointercancel", drop);

  refresh();
}

/**
 * A new start of an ordering: its entries in a new mixed order, never the right one, and unanswered again, as the
 * page showed it first. For a page that asks the same list in several runs.
 */
export function resetOrdering(list: HTMLElement, random: () => number = Math.random): void {
  const entries = [...list.querySelectorAll<HTMLElement>(":scope > li")];
  delete list.dataset["arranged"];
  for (const entry of entries) {
    entry.classList.remove("question-pair-wrong");
    entry.querySelector(".question-order-wrong")?.remove();
  }
  if (entries.length < 2) return;
  let order: number[];
  do {
    order = entries.map((_entry, index) => index).sort(() => random() - 0.5);
  } while (order.every((value, index) => Number(entries[value]?.dataset["item"]) === index));
  for (const index of order) {
    const entry = entries[index];
    if (entry) list.append(entry);
  }
  for (const [place, entry] of [...list.querySelectorAll<HTMLElement>(":scope > li")].entries()) {
    const up = entry.querySelector<HTMLButtonElement>('[data-move="-1"]');
    const down = entry.querySelector<HTMLButtonElement>('[data-move="1"]');
    if (up) up.disabled = place === 0;
    if (down) down.disabled = place === entries.length - 1;
  }
}
