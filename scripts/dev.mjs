import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const args = process.argv.slice(2).filter(argument => argument !== "--strictPort").map(argument => argument === "--host" ? "--hostname" : argument);
if (!args.includes("--hostname") && !args.some(argument => argument.startsWith("--hostname="))) args.push("--hostname", "0.0.0.0");
const child = spawnSync(process.execPath, [require.resolve("next/dist/bin/next"), "dev", ...args], { stdio: "inherit" });
process.exit(child.status ?? 1);
