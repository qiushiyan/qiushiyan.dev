import { select } from "@expressive-code/core/hast";

import type { ExpressiveCodePlugin } from "@expressive-code/core";

/** Languages that say nothing a reader wants to know. */
const unnamed = new Set(["plaintext", "text", "txt"]);

/** Puts a block's language on its frame as `data-lang`, which content.css sets into the opening line. */
export function pluginLanguageLabel(): ExpressiveCodePlugin {
  return {
    name: "Language label",
    hooks: {
      postprocessRenderedBlock: ({ codeBlock, renderData }) => {
        const frame = select(".frame", renderData.blockAst);
        if (frame && !unnamed.has(codeBlock.language))
          frame.properties.dataLang = codeBlock.language;
      },
    },
  };
}
