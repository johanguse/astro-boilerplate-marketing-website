import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SEED_FILE = path.resolve("seed/blog-seed.json");
const D1_DIRS = [
  path.resolve(".cloudflare/state/v3/d1/miniflare-D1DatabaseObject"),
  path.resolve(".wrangler/state/v3/d1/miniflare-D1DatabaseObject"),
];

function findLocalD1Databases(): string[] {
  const results: string[] = [];
  for (const dir of D1_DIRS) {
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir)) {
      if (entry.endsWith(".sqlite") && entry !== "metadata.sqlite") {
        results.push(path.join(dir, entry));
      }
    }
  }
  return results;
}

const explicitDbIdx = process.argv.indexOf("--db");
const explicitDb =
  explicitDbIdx !== -1 ? process.argv[explicitDbIdx + 1] : undefined;

const targets = explicitDb
  ? [path.resolve(explicitDb)]
  : findLocalD1Databases();

if (targets.length === 0) {
  console.error(
    [
      "No local Cloudflare D1 database found under .cloudflare/state/v3/d1/.",
      "Start `bun run dev` once (and open http://localhost:4321/blog/) so Miniflare initializes D1, then run `bun run blog:seed` again.",
      "Or pass `--db ./.emdash/local.db` to seed a standalone SQLite file.",
    ].join("\n")
  );
  process.exit(1);
}

for (const dbPath of targets) {
  console.info(
    `\nSeeding EmDash D1 database: ${path.relative(process.cwd(), dbPath)}`
  );
  const res = spawnSync(
    "bunx",
    [
      "emdash",
      "seed",
      "-d",
      dbPath,
      "--content",
      "--on-conflict=update",
      SEED_FILE,
    ],
    { stdio: "inherit" }
  );

  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}
