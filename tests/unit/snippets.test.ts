import { execFile } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import type { AnswerInput, CodeLanguage } from "@/domain/answer";

/*
 * Every code example of a concept answer must compile, alone or after the examples of the same
 * language that come before it. Each language gets the usual imports, so examples can stay short.
 */

const FOLDER = path.resolve("src/content/answers/oop");
const JAVAC = process.env.JAVAC ?? "javac";
const run = promisify(execFile);
const has = (command: string, flag: string) =>
  run(command, [flag]).then(
    () => true,
    () => false,
  );
const [hasCpp, hasJava, hasPython] = await Promise.all([has("g++", "--version"), has(JAVAC, "-version"), has("python3", "--version")]);

type Check = (code: string) => Promise<string>;

/** Runs a compiler on one file. Returns what it complained about, or an empty string. */
async function compile(name: string, code: string, command: (file: string, folder: string) => [string, string[]]): Promise<string> {
  const folder = mkdtempSync(path.join(tmpdir(), "conceptly-"));
  const file = path.join(folder, name);
  try {
    writeFileSync(file, code);
    const [program, options] = command(file, folder);
    await run(program, options);
    return "";
  } catch (error) {
    return error instanceof Error ? error.message : "failed";
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const CPP_HEADERS = [
  "algorithm", "array", "chrono", "cstdint", "exception", "fstream", "functional", "iostream", "map", "memory", "mutex",
  "optional", "set", "stdexcept", "string", "string_view", "thread", "unordered_map", "unordered_set", "utility", "variant", "vector",
];
const cppPrelude = `${CPP_HEADERS.map((header) => `#include <${header}>`).join("\n")}\n`;
const checkCpp: Check = (code) =>
  compile("snippet.cpp", cppPrelude + code, (file) => ["g++", ["-std=c++17", "-Wall", "-Wextra", "-fsyntax-only", file]]);

const JAVA_PACKAGES = ["java.io", "java.math", "java.nio.file", "java.sql", "java.time", "java.util", "java.util.concurrent", "java.util.function"];
const javaPrelude = `${JAVA_PACKAGES.map((name) => `import ${name}.*;`).join("\n")}\n`;
const checkJava: Check = (code) => {
  const name = /public (?:final |abstract )*(?:class|interface|enum|record) (\w+)/.exec(code)?.[1] ?? "Snippet";
  return compile(`${name}.java`, javaPrelude + code, (file, folder) => [JAVAC, ["-d", folder, file]]);
};

const checkPython: Check = (code) => compile("snippet.py", code, (file) => ["python3", ["-m", "py_compile", file]]);

const tsOptions: ts.CompilerOptions = {
  strict: true,
  noEmit: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  lib: ["lib.es2022.d.ts", "lib.esnext.disposable.d.ts", "lib.dom.d.ts"],
  types: [],
};
const libraries = new Map<string, ts.SourceFile | undefined>();
const checkTypeScript: Check = async (code) => {
  const host = ts.createCompilerHost(tsOptions);
  const read = host.getSourceFile.bind(host);
  host.getSourceFile = (name, target) => {
    if (name === "snippet.ts") return ts.createSourceFile(name, `${code}\nexport {};`, target);
    if (!libraries.has(name)) libraries.set(name, read(name, target));
    return libraries.get(name);
  };
  const program = ts.createProgram(["snippet.ts"], tsOptions, host);
  return ts
    .getPreEmitDiagnostics(program)
    .map((item) => ts.flattenDiagnosticMessageText(item.messageText, "\n"))
    .join("\n");
};

const CHECKS: Partial<Record<CodeLanguage, Check>> = {
  typescript: checkTypeScript,
  ...(hasCpp && { cpp: checkCpp }),
  ...(hasJava && { java: checkJava }),
  ...(hasPython && { python: checkPython }),
};

const files = readdirSync(FOLDER).filter((file) => /^\d\d\.ts$/.test(file));

describe("code examples", () => {
  it.concurrent.each(files.map((file) => `oop-${file.slice(0, 2)}`))(
    "%s compile",
    async (slug) => {
      const { answer } = (await import(`../../src/content/answers/oop/${slug.slice(4)}.ts`)) as { answer: AnswerInput };
      const blocks = answer.sections.flatMap((section) => section.blocks).filter((block) => block.type === "code");
      const earlier = new Map<CodeLanguage, string>();
      for (const { language, code, title } of blocks) {
        const check = CHECKS[language];
        if (!check) continue;
        const problem = await check(code);
        const all = `${earlier.get(language) ?? ""}\n${code}`;
        if (problem && earlier.has(language)) expect(await check(all), title.en).toBe("");
        else expect(problem, title.en).toBe("");
        earlier.set(language, all);
      }
    },
    90_000,
  );
});
