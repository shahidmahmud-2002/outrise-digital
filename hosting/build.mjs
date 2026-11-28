import { execFileSync } from "node:child_process";
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { extname, join, relative, sep } from "node:path";

const env = { ...process.env, OUTRISE_SITES_BUILD: "1", WRANGLER_SEND_METRICS: "false" };
const run = (file, args) => execFileSync(file, args, { env, stdio: "inherit" });
run(process.execPath, ["node_modules/@opennextjs/cloudflare/dist/cli/index.js", "build"]);

const assets = ".open-next/assets";
const sourceArchive = join(assets, "outrise-digital-source.zip");
if (process.argv.includes("--include-source")) {
  run("git", ["archive", "--format=zip", "--prefix=outrise-digital/", "--output=" + sourceArchive, "HEAD"]);
} else {
  await rm(sourceArchive, { force: true });
}

const types = {
  ".avif": "image/avif", ".css": "text/css; charset=utf-8", ".gif": "image/gif",
  ".ico": "image/x-icon", ".jpeg": "image/jpeg", ".jpg": "image/jpeg",
  ".js": "application/javascript; charset=utf-8", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp", ".woff": "font/woff", ".woff2": "font/woff2", ".zip": "application/zip",
};
const files = {};
for (const entry of await readdir(assets, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || entry.name.startsWith(".") || entry.name === "BUILD_ID") continue;
  const file = join(entry.parentPath, entry.name);
  const pathname = "/" + relative(assets, file).split(sep).map(encodeURIComponent).join("/");
  files[pathname] = [types[extname(file)] || "application/octet-stream", (await readFile(file)).toString("base64")];
}
await writeFile(".open-next/sites-assets.json", JSON.stringify({ origin: process.env.SITE_URL || "", files }));

// OpenNext's intermediate output can refer to the build machine. Wrangler resolves
// its dependency graph before the single portable module is sent to Sites.
const bundle = ".open-next/sites-bundle";
run(process.execPath, ["node_modules/wrangler/bin/wrangler.js", "deploy", "hosting/index.js", "--dry-run", "--minify", "--outdir", bundle]);
const extras = (await readdir(bundle)).filter(name => !["index.js", "index.js.map", "README.md"].includes(name));
if (extras.length) throw new Error("The Sites Worker still requires external files: " + extras.join(", "));

await mkdir("dist/server", { recursive: true });
await copyFile(join(bundle, "index.js"), "dist/server/index.js");
const config = JSON.parse(await readFile("wrangler.jsonc", "utf8"));
await writeFile("dist/server/wrangler.json", JSON.stringify({
  name: config.name, main: "index.js",
  compatibility_date: config.compatibility_date, compatibility_flags: config.compatibility_flags,
  d1_databases: config.d1_databases, r2_buckets: config.r2_buckets,
  no_bundle: true,
}, null, 2));
