/*
  Link decoration and plain inline code on top of the typography plugin. Size and rhythm are in src/styles/article.css.
*/
export const proseClasses = [
  "prose max-w-none",
  "prose-a:font-normal prose-a:decoration-current/40 prose-a:decoration-(length:--underline-thickness) prose-a:underline-offset-(--underline-offset)",
  "prose-a:transition-[text-decoration-color] prose-a:duration-150 prose-a:hover:decoration-current prose-a:active:decoration-current",
  "prose-code:font-normal prose-code:before:content-none prose-code:after:content-none",
].join(" ");
