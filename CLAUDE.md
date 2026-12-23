# CLAUDE.md — Conceptly

## 1. Project Overview

**Project Name:** Conceptly  
**Tagline:** From Confusion to Clarity.  
**Product:** Interactive, bilingual Software Engineering Interview Learning Platform.

Conceptly helps developers understand technical concepts through simple explanations, interactive diagrams, visual analogies, animations, and step-by-step problem-solving approaches.

The target audience is Junior to Mid-Level Software Engineers (approximately 0–4 years of experience).

**Core Philosophy:** Don't just help users memorize answers. Help them understand the concepts behind those answers.

Always prioritize learning quality, clarity, simplicity, and technical accuracy.

---

## 2. Technology Stack

Use the following technologies:

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** MongoDB
- **Code Display:** A lightweight, syntax-highlighted C++ code viewer

Use Server Components by default. Use Client Components only when interactivity, browser APIs, or client-side state is required.

Follow current stable APIs and official documentation. Use Context7 when available to verify unfamiliar or version-sensitive APIs.

---

## 3. Mandatory Workflow Before Coding

**Follow this workflow before every coding task.**

1. Read this `CLAUDE.md` file and understand the project conventions.
2. Inspect the existing project structure before modifying anything.
3. Understand the existing components, utilities, data models, and dependencies.
4. Check whether the requested functionality already exists.
5. Identify the files and components affected by the task.
6. Understand dependencies and potential side effects.
7. For complex tasks, create a clear implementation plan before coding.
8. Verify relevant documentation when working with unfamiliar libraries or APIs.
9. Implement the smallest maintainable solution that satisfies the requirements.
10. Run relevant linting, type checks, tests, and build verification after implementation.

Never blindly modify existing code. Never rewrite working components or architectural structures without a valid reason. Preserve existing functionality unless the task explicitly requires changing it.

For multi-step development, use the Superpowers workflow when available, especially for planning, TDD, debugging, and code review.

---

## 4. MVP Scope

The complete product will contain exactly **300 technical interview questions across 6 categories**, with 50 questions per category.

### Question Categories

1. Data Structures, Algorithms & Problem Solving — 50 questions.
2. Object-Oriented Programming (OOP) — 50 questions.
3. System Design — 50 questions.
4. Database Design (SQL & NoSQL) — 50 questions.
5. Web Application Security — 50 questions.
6. API Design, Optimization, DevOps, Testing, Deployment & Monitoring — 50 questions.

## 5. Core Product Features

### 5.1 Question Bank

- Organize questions into 6 categories.
- Support exactly 50 questions per category in the complete dataset.
- Provide clear category and question navigation.
- Design reusable question and answer components.

### 5.2 Bilingual Content

Every question and its complete answer must be available in:

- English
- Bengali

Requirements:

- Provide an easily accessible language switcher.
- Keep the entire learning experience consistent with the selected language.
- Translate explanations naturally rather than literally.
- Maintain technical accuracy in both languages.
- Preserve standard technical terminology where appropriate.
- Ensure Bengali typography and formatting remain readable.
- Diagram labels, analogies, captions, and instructional text must also support both languages.

Both language versions must provide equivalent educational value.

### 5.3 Interactive Diagrams

Use interactive diagrams whenever visual representation improves understanding.

Examples include:

- Binary Tree Traversal
- Database Relationships
- System Architecture
- Client-Server Communication
- Authentication Lifecycle
- Load Balancing
- API Request Lifecycle

Prefer interactive SVG or React components over static images when interaction provides educational value. Users should be able to explore relevant diagram elements through clicks, steps, or other appropriate interactions.

### 5.4 Visual Analogies

Use meaningful real-world visual analogies to explain difficult technical concepts.

Examples:

- Queue: People waiting in a line.
- Database Indexing: A library catalog.
- Load Balancing: Distributing customers among multiple service counters.
- Caching: Keeping frequently used items nearby.

Analogies must simplify the actual technical concept without introducing misleading explanations.

### 5.5 Step-by-Step Visual Explanations

Break complex workflows into understandable steps. Provide interactive step navigation where useful.

Examples include:

- HTTP Request Lifecycle
- JWT Authentication Flow
- CI/CD Pipeline
- Database Transaction Lifecycle
- Binary Search Execution
- Notification Delivery Process

Users should be able to move between steps and understand what happens at each stage.

### 5.6 Educational Animations

Use animations to explain how technical concepts work.

Examples include:

- Sorting Algorithms
- Binary Search
- Stack and Queue Operations
- Tree Traversal
- Graph Traversal
- Request Processing
- Data Flow Between System Components

Animations must serve an educational purpose, not merely decorate the interface.

### 5.7 Beginner-Friendly Explanations

Every answer must be understandable to developers from beginner to mid-level.

- Start with the fundamental concept.
- Use simple language.
- Explain unfamiliar technical terms.
- Use practical examples.
- Introduce complexity gradually.
- Explain important trade-offs for intermediate topics.
- Never sacrifice technical accuracy for simplicity.

---

## 6. DSA & Problem-Solving Experience

The DSA section has a specific learning structure. Follow it consistently.

There must be **no code editor, IDE, code execution, compiler, or multi-language programming support** in the MVP.

Every problem-solving question must contain the following sections:

### 6.1 Problem Statement

Present the original question clearly. Explain what the problem asks the user to accomplish.

### 6.2 Problem Breakdown

Break the problem into smaller parts. Explain:

- What information is given.
- What needs to be calculated or returned.
- What constraints matter.
- What makes the problem challenging.

### 6.3 Solution Approach & Thinking Process

Explain how to approach the problem step by step. Include:

- How to understand the problem.
- How to recognize useful patterns.
- Why a particular data structure or algorithm is appropriate.
- How to develop the solution logically.
- Important edge cases.
- Time and space complexity.

Focus on teaching the thinking process rather than simply presenting the final answer.

### 6.4 Hidden C++ Reference Solution

The complete C++ solution must initially remain hidden.

- Start a 10-minute countdown when the user opens a problem-solving question.
- Keep the reference code inaccessible through the normal interface during the countdown.
- Display the remaining time clearly.
- Allow users to think about and solve the problem independently.
- Reveal the C++ solution automatically when the 10 minutes have elapsed.
- Allow users to view the solution after the waiting period.
- Use C++ exclusively for reference solutions.

Use timestamp-based countdown logic rather than relying solely on decrementing a counter.

For the initial MVP, this is a learning-oriented reveal mechanism, not a security guarantee against users inspecting browser code.

Reference solutions must be:

- Correct and compilable.
- Cleanly formatted.
- Consistent with the previously described solution approach.
- Appropriate for Junior/Mid-Level developers.

Do not introduce a code editor or code execution functionality.

---

## 7. Answer Content Structure

Use a consistent but flexible answer structure. Not every question requires every visual component. Select the explanation format based on the actual topic.

Possible answer components:

1. Direct Explanation
2. Concept Breakdown
3. Real-World Analogy
4. Interactive Diagram
5. Step-by-Step Workflow
6. Practical Example
7. Code Example, where relevant
8. Advantages and Disadvantages
9. Comparison and Trade-offs
10. Complexity Analysis, where relevant
11. Key Takeaways

Do not force unnecessary diagrams, animations, analogies, or sections into simple questions. Each answer should be as comprehensive as necessary, but never unnecessarily lengthy.

---

## 8. Design System & UI/UX Principles

Conceptly is a reading-first educational platform. The interface must feel calm, clean, professional, modern, and comfortable for extended study sessions.

### Color Palette

Color Platte (UI):

Primary Background — Soft Ivory
#F7F6F2 - Main reading canvas

Surface — Clean White
#FFFFFF - Cards, content panels


Primary Text — Deep Slate
#263238 - Headings and body text


Secondary Text — Muted Slate
#596579 - Descriptions, metadata


Primary Brand — Indigo
#4F46E5 - Primary buttons, active states, links


Secondary Accent — Teal
#0F766E - Interactive elements, highlights


Soft Section Background
#F1F5F9 - Alternate sections, sidebar

### Skills/Plugins/MCP Should Use Based On Need:

-- Unslop
-- UI/UX Pro
-- Superpowers
-- Graphify
-- Cloudfare Security Audit Skill
-- Context7
-- Fature Dev


### Fonts:

-- Main UI - Hind Siliguri
-- English + Bangla Questions - Hind Siliguri
-- Long-form Answers - Hind Siliguri
-- English Decorative Labels - Share Tech
-- Code Editor - JetBrains Mono

### Design Principles

- Prioritize readability over visual decoration.
- Avoid excessive colors and gradients.
- Avoid unnecessarily bright or neon colors.
- Maintain consistent spacing and typography.
- Use sufficient whitespace.
- Keep question and answer layouts clean.
- Use clear visual hierarchy.
- Keep diagrams visually consistent.
- Avoid unnecessary cards and borders.
- Provide comfortable paragraph spacing.
- Ensure responsive layouts.

### Typography

- Use a font family that properly supports both Bengali and Latin scripts.
- Hind Siliguri is the preferred primary font candidate.
- Use JetBrains Mono for code.
- Do not use highly stylized fonts for long-form reading.
- Maintain readable font sizes and comfortable line heights.

### Accessibility

- Follow WCAG 2.2 AA contrast requirements.
- Provide visible focus states.
- Support keyboard navigation.
- Do not communicate information using color alone.
- Ensure interactive diagrams have accessible labels or alternatives.
- Respect reduced-motion preferences.

---

## 9. Architecture & Backend Guidelines

Keep the architecture modular, maintainable, and easy to extend. Use a clear separation of concerns.

---

## 10. Code Quality Standards

- Use TypeScript strictly.
- Avoid `any` unless there is a justified reason.
- Prefer reusable, focused components.
- Avoid unnecessary component complexity.
- Keep components small and maintainable.
- Extract reusable business logic.
- Use proper error handling.
- Validate external and user-provided data.
- Avoid duplicated logic.
- Use semantic HTML.
- Follow Next.js App Router conventions.
- Prefer server-side rendering where appropriate.
- Avoid unnecessary client-side JavaScript.
- Avoid unnecessary dependencies.
- Never hardcode secrets or credentials.
- Keep configuration in environment variables.
- Do not ignore TypeScript or lint errors.

Do not over-engineer the MVP.

---

## 11. Performance & Security

Conceptly must remain fast and lightweight.

- Avoid unnecessary client components.
- Lazy-load expensive visualizations where appropriate.
- Load complex diagrams only when needed.
- Avoid unnecessarily large animation bundles.
- Optimize images and static assets.
- Prevent layout shifts.
- Keep dependencies minimal.
- Validate data at API boundaries.
- Apply secure input handling.
- Never expose server-only code or secrets to the browser.

If code execution is not part of the MVP, do not introduce compiler APIs or execution infrastructure.

---

## 12. Testing & Verification

Use appropriate testing strategies.

- Unit tests for important business logic.
- Component tests for complex interactive components.
- Browser testing with Playwright when available.
- Verify Bengali and English content rendering.
- Test countdown and solution reveal behavior.
- Test language switching.
- Test diagram interactions.
- Verify responsive layouts.
- Check loading, error, and empty states.

Run the relevant commands after implementation:

- Lint
- Type checking
- Tests
- Production build

Never claim that something works without verifying it.

---

## 13. MVP Scope Restrictions

The initial MVP includes only:

- Landing Page
- Six Question Categories
- Ten Demo Questions
- Bilingual Questions and Answers
- Interactive Diagrams
- Visual Analogies
- Step-by-Step Explanations
- Educational Animations
- DSA Problem Breakdown
- Solution Approach and Thinking Process
- Ten-Minute Hidden C++ Solution Reveal

Do not introduce the following features:

- Login or Signup
- Authentication
- Admin Panel
- User Management
- Subscription or Payment
- Leaderboards
- Gamification
- Community Features
- User Analytics
- AI Chatbot
- Code Editor or IDE
- Code Execution or Compiler Integration
- Multi-language Code Playground

Do not expand the product scope without explicit instructions.

---

## 14. Development Principles

1. Understand before implementing.
2. Prioritize functionality over decorative complexity.
3. Prefer simple solutions over unnecessary abstractions.
4. Build reusable components where reuse is justified.
5. Keep visual behavior consistent across categories.
6. Maintain equal quality between Bengali and English.
7. Do not generate generic or repetitive educational content.
8. Do not use diagrams simply to make a page look interactive.
9. Use animations only when they improve understanding.
10. Preserve the original educational intent of every question.

For major architectural decisions, explain the trade-offs briefly before implementation.

When working on a specific feature, do not unnecessarily modify unrelated parts of the project.

---

## 15. Definition of Done

A task is complete only when:

- The requested functionality is implemented.
- Existing functionality remains intact.
- The UI follows the Conceptly design system.
- Bengali and English rendering work where applicable.
- TypeScript has no relevant errors.
- Linting passes.
- Relevant tests pass.
- The production build succeeds.
- No unnecessary dependencies or unrelated features have been introduced.

At the end of each substantial implementation task, provide a short summary of:

1. What was implemented.
2. Which important files were changed.
3. Which verification commands were executed.
4. Any remaining limitations or issues.

---

## Final Instruction

Always treat this file as the primary project-level development guideline. Read and follow it before starting any coding task.

Use the project's existing implementation and actual requirements as the source of truth. Never assume requirements that have not been provided.

When requirements are unclear, inspect the existing code and documentation first. Make reasonable decisions for minor implementation details, but do not invent new product features.

**Build Conceptly as an educational platform where users genuinely understand software engineering concepts — from confusion to clarity.**

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
