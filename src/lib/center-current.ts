/** Scrolls a table of contents so the reader's section sits mid-list, with its neighbours in view. */
export const centerCurrent = (list: HTMLElement) => {
  const link = list.querySelector("[aria-current]");
  if (!link) return;
  const row = link.getBoundingClientRect();
  const box = list.getBoundingClientRect();
  list.scrollTop += row.top + row.height / 2 - (box.top + box.height / 2);
};
