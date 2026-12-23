// Runs the code examples of posts, notes and docs/showcase, and checks the results they show.
// docs/examples.md describes how a post uses them.
//
//   pnpm examples                   check every post
//   pnpm examples <post>            check one, by its directory name
//   pnpm examples <post> --write    record what its examples print now
//
// A post uses code/<name>.out or code/<name>.json; code/<name>.ts prints it.
import { spawnSync } from "node:child_process";
import { glob, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const commands = { ".ts": "node", ".sh": "bash" };

const args = process.argv.slice(2);
const write = args.includes("--write");
const [name] = args.filter((arg) => arg !== "--write");
if (write && !name) {
  console.error("Name the post to record: pnpm examples <post> --write");
  process.exit(2);
}

/** Checks or records one post's results. Returns whether they all hold. */
const runPost = async (post) => {
  const code = path.join(root, path.dirname(post), "code");
  const text = await readFile(path.join(root, post), "utf8");
  const results = new Set(
    [...text.matchAll(/\bcode\/([\w.-]+\.(?:out|json))\b/g)].map(([, file]) => file),
  );
  const sources = (await readdir(code).catch(() => [])).filter(
    (file) => path.extname(file) in commands,
  );
  const examples = results.size > 0 || sources.length > 0;
  if (!examples && !name) return true;

  console.log(post);
  let ok = true;
  const fail = (file, why) => {
    ok = false;
    console.log(`  ✗ ${file}: ${why.replaceAll("\n", "\n    ")}`);
  };
  if (!examples) console.log("  no examples to run");
  else if (results.size === 0) fail("code/", "the post shows no result (code/<name>.out or .json)");

  for (const result of results) {
    const source = sources.find((file) => path.parse(file).name === path.parse(result).name);
    if (!source) {
      fail(result, "no example prints it; expected a .ts or .sh file of the same name");
      continue;
    }
    const run = spawnSync(commands[path.extname(source)], [source], {
      cwd: code,
      encoding: "utf8",
      env: { ...process.env, FORCE_COLOR: undefined, NO_COLOR: "1" },
    });
    if (run.status !== 0) {
      fail(source, `failed\n${(run.stderr || String(run.error ?? run.signal ?? "")).trim()}`);
      continue;
    }
    const file = path.join(code, result);
    const recorded = await readFile(file, "utf8").catch(() => null);
    if (recorded === run.stdout) {
      console.log(`  ✓ ${source} prints ${result}`);
    } else if (write) {
      await writeFile(file, run.stdout);
      console.log(`  ✎ ${source} recorded ${result}`);
    } else {
      fail(
        source,
        `${result} is out of date\nrecorded: ${recorded?.trimEnd() ?? "nothing"}\nprints:   ${run.stdout.trimEnd()}`,
      );
    }
  }

  // Code typed into the post is fine for a fragment, but nothing has run it.
  const lines = text.split("\n");
  let fence;
  lines.forEach((line, index) => {
    const [, ticks, lang] = line.match(/^\s*(`{3,})(.*)$/) ?? [];
    if (!ticks) return;
    if (fence) {
      if (ticks.length >= fence.length && !lang) fence = undefined;
      return;
    }
    fence = ticks;
    const meta = lines.slice(index + 1).findIndex((next) => !next.startsWith("#|"));
    const fromFile = lines.slice(index + 1, index + 1 + meta).some((l) => /^#\|\s*file:/.test(l));
    if (!fromFile) console.log(`  · line ${index + 1}: ${lang || "plain"} block typed in, not run`);
  });
  return ok;
};

const posts = (
  await Array.fromAsync(
    glob(`{content/posts,content/notes,docs}/${name ?? "*"}/index.mdx`, { cwd: root }),
  )
).sort();
if (posts.length === 0)
  console.error(`No index.mdx for ${name ?? "any post"} in content/posts, content/notes or docs`);

let ok = posts.length > 0;
for (const post of posts) ok = (await runPost(post)) && ok;
process.exitCode = ok ? 0 : 1;
