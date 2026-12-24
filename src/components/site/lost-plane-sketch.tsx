import { sketch } from "@/components/figures/sketch";

/** What the plane is thrown at: a page that isn't there. */
export const MissingPage = () =>
  sketch({ alt: "", height: 196 }, ({ box }) => {
    box("page", 236, 14, 104, 52, "this page", { dashed: true, color: "muted" });
  });
