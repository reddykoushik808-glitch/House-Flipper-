import { spawn } from "node:child_process";

const commands = [
  ["web", "npm", ["--workspace", "apps/web", "run", "dev"]],
  ["api", "npm", ["--workspace", "apps/api", "run", "start:dev"]]
];

const children = commands.map(([name, command, args]) => {
  const child = spawn(command, args, { stdio: "inherit", shell: true });
  child.on("exit", (code) => {
    if (code && code !== 0) process.exitCode = code;
  });
  return child;
});

process.on("SIGINT", () => {
  children.forEach((child) => child.kill("SIGINT"));
});
