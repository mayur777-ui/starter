import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve, delimiter } from "node:path";

const windows = process.platform === "win32";
const bin = resolve(".venv", windows ? "Scripts" : "bin");
const python = resolve(bin, windows ? "python.exe" : "python");
const action = process.argv[2];

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (action === "setup") {
  if (!existsSync(python)) {
    run(process.env.PYTHON || (windows ? "python" : "python3"), ["-m", "venv", ".venv"]);
  }
  run(python, ["-m", "pip", "install", "-r", "backend/requirements.txt"]);
  run(process.execPath, [process.env.npm_execpath, "ci"]);
} else if (!existsSync(python)) {
  console.error("Run npm run setup first.");
  process.exit(1);
} else if (action === "test") {
  run(python, ["-m", "unittest", "discover", "-s", "backend/tests"]);
} else if (action === "dev") {
  process.env.PATH = bin + delimiter + process.env.PATH;
  run(process.execPath, [process.env.npm_execpath, "run", "dev:servers"]);
} else {
  throw new Error("Unknown action");
}
