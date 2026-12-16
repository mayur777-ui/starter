import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

process.chdir(resolve(import.meta.dirname, ".."));
const windows = process.platform === "win32";
const venv = resolve("backend", ".venv");
const python = resolve(venv, windows ? "Scripts/python.exe" : "bin/python");
const vite = resolve("frontend/node_modules/vite/bin/vite.js");

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: "inherit", ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function dev() {
  if (!existsSync(python) || !existsSync(vite)) {
    console.error("Run node scripts/run.mjs setup first.");
    process.exit(1);
  }

  const api = spawn(python, [
    "-m", "uvicorn", "backend.app.main:app", "--reload", "--reload-dir", "backend/app",
  ], { stdio: "inherit" });
  const ui = spawn(process.execPath, [vite], { cwd: "frontend", stdio: "inherit" });

  let stopping = false;
  function stop(code) {
    if (stopping) return;
    stopping = true;
    process.exitCode = code;
    for (const child of [api, ui]) {
      if (!child.pid || child.exitCode !== null || child.signalCode) continue;
      if (windows) {
        spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
      } else {
        child.kill("SIGTERM");
      }
    }
  }

  for (const child of [api, ui]) {
    child.once("exit", code => stop(code ?? 1));
    child.once("error", error => {
      console.error(error.message);
      stop(1);
    });
  }
  process.once("SIGINT", () => stop(0));
  process.once("SIGTERM", () => stop(0));
}

switch (process.argv[2]) {
  case "setup":
    if (!existsSync(python)) {
      run(process.env.PYTHON || (windows ? "python" : "python3"), ["-m", "venv", venv]);
    }
    run(python, ["-m", "pip", "install", "-r", "backend/requirements.txt"]);
    run("npm", ["ci"], { cwd: "frontend", shell: windows });
    break;
  case "dev":
    dev();
    break;
  default:
    console.error("Usage: node scripts/run.mjs <setup|dev>");
    process.exitCode = 1;
}
