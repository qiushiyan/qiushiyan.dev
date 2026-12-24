/*
  Sizes of the pictures posts load from other sites. Astro measures the ones
  beside a post; these it can't, and without a size the text below jumps when
  one arrives. A picture missing here is named in the build's log.
*/
const sizes: Record<string, [width: number, height: number]> = {
  "https://github.com/qiushiyan/durable-object-chat/blob/main/image.png?raw=true": [2984, 1676],
  "https://web.dev/static/learn/performance/understanding-the-critical-path/image/fig-1-v2.svg": [
    406, 514,
  ],
  "https://web.dev/static/learn/performance/optimize-resource-loading/image/fig-2.svg": [820, 200],
  "https://web.dev/static/articles/identify-resources-via-network-panel/image/chrome-devtools-network-4df907e09f1c1_1920.png":
    [1520, 1144],
  "https://web.dev/static/articles/optimize-inp/image/interaction-latency_1920.png": [1071, 690],
};

/** `width` and `height` for a remote picture, or nothing for a local one. */
export const remoteImageSize = (src: string) => {
  if (!/^https?:/.test(src)) return {};
  const size = sizes[src];
  if (!size) console.warn(`[content] ${src} has no size in src/lib/markdown/remote-images.ts.`);
  return size ? { width: size[0], height: size[1] } : {};
};
