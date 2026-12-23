import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const npm = process.env.npm_execpath;

function npmCommand(...args) {
  return npm ? [process.execPath, npm, ...args] : ["npm", ...args];
}

const steps = [
  { name: "Lint", command: npmCommand("run", "lint") },
  { name: "Typecheck", command: npmCommand("run", "typecheck") },
  { name: "Build", command: npmCommand("run", "build") },
  { name: "Tests", command: npmCommand("test", "--ignore-scripts") },
  { name: "Package contents", command: npmCommand("run", "pack:check") }
];

let failed = false;
for (const step of steps) {
  console.log(`\n## ${step.name}\n`);
  const [command, ...args] = step.command;
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit" });
  if (result.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
