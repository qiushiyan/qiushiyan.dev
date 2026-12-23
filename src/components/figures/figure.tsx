import type { ReactNode } from "react";

/**
 * The frame around a figure in a post. Give `alt` when the figure is a
 * picture: a screen reader then hears that in place of what is inside. Leave
 * it out when the words inside are there to be read, such as a conversation.
 */
export const Figure = ({
  alt,
  caption,
  children,
}: {
  alt?: string;
  caption?: ReactNode;
  children: ReactNode;
}) => (
  <figure className="image not-prose">
    <div className="w-full text-sm/snug" {...(alt && { role: "img", "aria-label": alt })}>
      {children}
    </div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
);
