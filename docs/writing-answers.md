# Writing an answer

An answer teaches one interview question to a developer with 0 to 4 years of experience, in English and Bengali. It is data, not markup: a TypeScript file that exports an `AnswerInput`. `src/content/answers/dsa/01.ts` is the model for a problem. `src/content/answers/oop/06.ts` and `src/content/answers/oop/14.ts` are the models for a concept.

The question itself lives in `src/content/bank/*.json`. It is copied word for word from the source document. Never edit it, and never repeat it in an answer, because the page already shows it above.

## Facts first

1. Read at least two sources on the topic before writing. Compare what they say about correctness, complexity and edge cases.
2. Cite only pages you opened. They must be registered in `src/content/sources.ts`, then used through `cite(...)`.
3. Never copy sentences from a source. Explain it your own way.
4. When sources disagree, or a claim depends on the language or library, say so in the answer.
5. State complexity precisely: average, worst case or amortized, extra space, and whether the output or the recursion stack is counted.

## Structure

A problem (`kind: "problem"`) has these sections, in this order. Ids are fixed, titles may vary.

| Id | Purpose |
| --- | --- |
| `breakdown` | What is given, what is wanted, which conditions matter and why it is tricky. One `example` block. |
| `approach` | How to get from the statement to the idea: the obvious solution, what makes it slow, the pattern to recognize, why this structure fits, the steps. The visual goes here. |
| `edge-cases` | Cases that break real implementations, each with the reason. |
| `complexity` | One `complexity` block that compares the chosen approach with its alternatives, with reasons. |

It also needs a C++ `solution` that follows the approach just described. The solution is hidden for ten minutes, so do not paste its code into the sections.

A concept (`kind: "concept"`) has no fixed sections. Choose ids and titles that answer the question in the order an interviewer asks it, and answer every part of the question. It has no `solution`, and so no waiting time. See [Concept answers](#concept-answers).

Both kinds need a `shortAnswer` (3 to 6 sentences, what you would say first in the interview), 3 to 5 `takeaways`, and `references`.

Aim for 700 to 1,200 English words. Cut anything that repeats. Leave out blocks that add nothing: not every answer needs an analogy, a table or a note.

## Concept answers

- Answer the question that was asked, in its own scenario. If it names a `BankAccount` or an `OrderManager`, use that class. Do not open with a textbook definition of a term the question does not ask about.
- Say what experienced engineers would say: when the rule does not apply, what it costs, what they would check first. An answer that only praises a principle is incomplete.
- Separate the principle from the language. When Java, C#, C++, Python and TypeScript behave differently and it matters, say so and name them.
- Pick one language for the main example, the one where the point is clearest. Code blocks can use C++, TypeScript, Java, Python and the other names in `CODE_LANGUAGES`. Show code with a purpose, usually 10 to 30 lines, and lines of at most 80 characters.
- Every example must compile, alone or after the earlier examples of the same language in the answer. `tests/unit/snippets.test.ts` checks this and adds the usual headers and imports, so leave those out. A line that must not compile goes in a comment.
- Run code whose output you state.

## Blocks

`text`, `heading`, `list`, `steps`, `example`, `code`, `table`, `complexity`, `note`, `tradeoffs`, `analogy` and `visual`. Their exact fields are in `src/domain/answer.ts`. Text may contain `**bold**` and `` `code` ``, nothing else. An `analogy` needs exactly three pairs and an honest `limit`. Its `scene` is optional.

## Visuals

A visual must explain the mechanism, not decorate the page. The reader should be able to predict the next step.

`trace` plays an algorithm step by step. Run the real algorithm in the content file and record a frame at each step, as `01.ts` does, so the picture cannot disagree with the code. The helpers are in `src/content/answers/builders.ts`, the panels in `src/domain/visual.ts`:

| Panel | Use it for |
| --- | --- |
| `array` | Arrays and strings, with pointers, windows or bars |
| `stack`, `queue`, `map`, `vars` | State kept beside the input |
| `linked-list` | Nodes and links that change, cycles, doubly linked lists |
| `tree` | Binary trees, heaps, recursion trees |
| `graph` | BFS, DFS, dependencies (drawn by Cytoscape) |
| `grid` | Matrices, DP tables, hash buckets |
| `intervals` | Meetings and time ranges |
| `classes` | UML class diagrams: classes, interfaces and how they relate |
| `objects` | Variables, objects in memory and the references between them |

- `classes(...)` takes the classes once, with their place (`at: [column, row]`, three columns at most, half columns allowed), and links written as `"circle implements shape"`. The relations are `inherits`, `implements`, `association`, `aggregation`, `composition` (from the whole to the part) and `depends`. Put a parent above its children and a user above what it uses, so that lines run between rows. Keep names under about 16 characters, and members short.
- `objects(...)` takes `variables` and `objects`. A field holds a `value` or a reference `to` an object, never both. Use it for copies, identity, shared state, lifetimes and leaks.
- Every frame of a scenario has the same panels in the same order. An empty array or stack is allowed.
- Marks: `active` (this step), `window` (current range), `done` (settled), `muted` (ruled out or passed), `warn` (conflict). The legend must say in words what every used mark means.
- A phone is 330 pixels wide. Keep arrays and grids to about 10 cells of up to 3 characters, linked lists to 6 nodes, trees to 8 nodes across.
- Use 5 to 12 frames, and never more than 24. Each frame has a short title and one or two sentences that say what happened **and why**. Keep the text under about 220 characters.
- Two or three scenarios are useful when they show different behavior: the sample, an edge case, a failure.
- Use inputs from the question when it has them.

`flow` (boxes and arrows, drawn by React Flow) suits processes and decisions. `growth-chart` compares complexities. `simulation` reuses a hand-built component.

## English

Short, plain sentences. Explain a term the first time it appears. Say "you". No hype, no filler, no exclamation marks, no em dashes. Prefer a concrete number to an adjective.

## Bengali

The Bengali version is written, not translated. Read the English once, then explain the same idea the way an experienced Bengali-speaking engineer would tell a colleague. It must teach exactly as much as the English.

- Keep the terms engineers really say in English, in Latin letters: array, stack, node, pointer, index, hash map, recursion, time complexity, loop, return, edge case. Join Bengali endings with a hyphen: `array-টি`, `stack-এ`, `node-গুলো`, `O(n)-এ`.
- Use the polite, active "আপনি" and everyday verbs: করুন, দেখুন, ধরুন, রাখুন, খুঁজুন. Avoid stiff written forms such as প্রদান করা, সম্পাদন করা, নিম্নলিখিত, উক্ত, ব্যবহারপূর্বক, পরিলক্ষিত.
- Change the sentence structure freely. Bengali puts the verb last and often drops the subject. If a sentence sounds like English with Bengali words, rewrite it.
- Split long sentences. End them with "।".
- Say বাঁ, ডান, আগে, পরে, উপরে, নিচে, মাঝখানে rather than transliterated English.
- Do not coin Bengali words for technical terms (no "সারি" for array, no "স্তূপ" for stack, unless it is the analogy itself).
- Code, variable names and sample values stay in Latin digits. Counts in prose may use Bengali digits, with commas in the local style (১,০০,০০০).

| Stiff | Natural |
| --- | --- |
| এই অ্যালগরিদমটি রৈখিক সময়ে সম্পাদিত হয়। | পুরো array একবার ঘুরলেই কাজ শেষ, তাই সময় লাগে O(n)। |
| যদি স্ট্যাকটি খালি হয় তবে মিথ্যা প্রত্যাবর্তন করুন। | stack খালি থাকলে `false` return করুন। |
| এটি অতিরিক্ত মেমরির ব্যবহার পরিহার করে। | এতে বাড়তি memory লাগে না। |
| আমরা প্রতিটি উপাদানের উপর পুনরাবৃত্তি করি। | একটি একটি করে সব element দেখি। |

Inline code must match in both languages: if the English sentence has `` `low` ``, so does the Bengali one.

## C++ solutions

- C++17, a complete program. `main` runs the sample from the question and prints its result.
- Must compile with `-std=c++17 -Wall -Wextra -Werror`. Explicit `std::`, no `using namespace std`, no `<bits/stdc++.h>`.
- Clear names, short functions, comments only where the reason is not obvious.
- Avoid overflow, deep recursion that the stated limits would break, and undefined behavior on empty input. If a simple version has such a limit, use the safe version, or say so in `notes`.
- `notes` (2 to 4) explain choices in the code that the approach did not cover.
- Add `tests/cpp/dsa-NN.cpp`, which compares the solution with a brute-force version on random small inputs and checks the edge cases, and `tests/cpp/dsa-NN.out`, the exact expected output of `main`. See `tests/cpp/dsa-01.cpp`.

## Check

```bash
npx vitest run tests/unit/content.test.ts -t dsa-07
```

It checks the structure, both languages, and the C++ code. For a concept answer, also run `npx vitest run tests/unit/snippets.test.ts -t oop-06`. Java examples are checked when `javac` is on the path, or when `JAVAC` names it. Then register the answer in the `index.ts` of its folder and read it in the browser in both languages, at phone width too.
