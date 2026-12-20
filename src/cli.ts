#!/usr/bin/env bun
// anti-slop CLI: check (static gate), check:dom (rendered gate), init (drop-in).

import { relative } from "node:path";
import { parseArgs } from "node:util";
import { lintPaths, RULES, type RuleId } from "./lint-static.ts";
import type { InitStack } from "./init.ts";

const STACKS: readonly InitStack[] = ["css", "tailwind", "react", "vue", "svelte"];

const USAGE = `Usage:
  anti-slop check [paths...]                  Static gate. Default path: .
  anti-slop check:dom <url-or-file> [--mode app|landing] [--scheme light|dark] [--accent teal|green|plum|vermilion|graphite]
                                              Rendered DOM gate. Needs Playwright.
  anti-slop init <target-dir> [--stack css|tailwind|react|vue|svelte] [--mode app|landing] [--force]
                                              Copy kit files, docs, and agent rules into a project. Default stack: css.

Options:
  --json     Print findings as JSON (check, check:dom).
`;

const [command, ...rest] = process.argv.slice(2);
process.exitCode = await run(command, rest);

async function run(command: string | undefined, argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      mode: { type: "string" },
      stack: { type: "string" },
      scheme: { type: "string" },
      accent: { type: "string" },
      force: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  if (values.help || !command) {
    process.stdout.write(USAGE);
    return command ? 0 : 2;
  }
  const mode = values.mode;
  if (mode !== undefined && mode !== "app" && mode !== "landing") return usageError(`--mode must be app or landing`);
  const stack = values.stack;
  if (stack !== undefined && !isStack(stack)) return usageError(`--stack must be css, tailwind, react, vue, or svelte`);
  const scheme = values.scheme;
  if (scheme !== undefined && scheme !== "light" && scheme !== "dark") return usageError(`--scheme must be light or dark`);
  const accent = values.accent;
  if (accent !== undefined && !["teal", "green", "plum", "vermilion", "graphite"].includes(accent)) {
    return usageError(`--accent must be teal, green, plum, vermilion, or graphite`);
  }

  switch (command) {
    case "check": {
      const { findings, filesScanned } = lintPaths(positionals.length ? positionals : ["."]);
      const located = findings.map((f) => ({ ...f, file: relative(process.cwd(), f.file) || f.file }));
      return printFindings(located.map((f) => ({ ...f, where: `${f.file}:${f.line}:${f.column}` })), `${filesScanned} files`, values.json);
    }
    case "check:dom": {
      const target = positionals[0];
      if (!target) return usageError("check:dom needs a URL or an HTML file path");
      const { lintDom } = await import("./lint-dom.ts");
      try {
        const findings = await lintDom(target, { mode, scheme, accent });
        return printFindings(findings, target, values.json);
      } catch (error) {
        console.error(`anti-slop: ${error instanceof Error ? error.message : String(error)}`);
        return 2;
      }
    }
    case "init": {
      const target = positionals[0];
      if (!target) return usageError("init needs a target directory");
      const { initProject } = await import("./init.ts");
      try {
        const result = await initProject(target, { mode: mode ?? "app", stack: stack ?? "css", force: values.force });
        for (const line of result.log) console.log(line);
        return 0;
      } catch (error) {
        console.error(`anti-slop: ${error instanceof Error ? error.message : String(error)}`);
        return 1;
      }
    }
    default:
      return usageError(`unknown command: ${command}`);
  }
}

type Printable = { where: string; rule: RuleId; match: string };

function printFindings(findings: Printable[], scope: string, json: boolean): number {
  if (json) {
    const out = findings.map((f) => ({ ...f, message: RULES[f.rule].message, fix: RULES[f.rule].fix }));
    console.log(JSON.stringify(out, null, 2));
    return findings.length ? 1 : 0;
  }
  for (const f of findings) {
    console.log(`${f.where}  ${f.rule}  ${RULES[f.rule].message}: "${f.match}"`);
    console.log(`  fix: ${RULES[f.rule].fix}`);
  }
  const summary = findings.length
    ? `anti-slop: ${findings.length} problem${findings.length === 1 ? "" : "s"} in ${scope}`
    : `anti-slop: 0 problems in ${scope}`;
  (findings.length ? console.error : console.log)(summary);
  return findings.length ? 1 : 0;
}

function usageError(message: string): number {
  console.error(`anti-slop: ${message}\n\n${USAGE}`);
  return 2;
}

function isStack(value: string): value is InitStack {
  return (STACKS as readonly string[]).includes(value);
}
