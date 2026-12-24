# Graph Report - Conceptly  (2026-12-25)

## Corpus Check
- 313 files · ~451,837 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 38 file(s) not represented in the graph (top: .out 35, .example 1, (none) 1)

## Summary
- 3087 nodes · 7265 edges · 161 communities (147 shown, 14 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 336 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0ee80dd8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLAUDE.md — Conceptly
- frame
- validate-coverage-ledger.cjs
- validate-findings.cjs
- trace-player.tsx
- fill
- steps
- run-agents.cjs
- plan-units.cjs
- gate.cjs
- scan-deps.test.cjs
- build-packet.cjs
- advise.cjs
- ref_node_path
- answer.ts
- text
- scan-deps.cjs
- security-diff-review
- safe-open.test.cjs
- omp-source.py
- 23.ts
- cross-unit.test.cjs
- answer-block.tsx
- build-packet.test.cjs
- merge-units.cjs
- params.ts
- Unit review mode
- org-context.test.cjs
- layout.tsx
- attack-classes.cjs
- safe-git.cjs
- question-repository.ts
- Security Audit
- security-unit-review
- run
- Framework and server security defaults
- target-files.test.cjs
- db/import-content.ts
- jwt-inspector.tsx
- [slug]/page.tsx
- visuals.test.tsx
- collect
- solution-panel.tsx
- properties
- token-bucket.tsx
- compilerOptions
- plan-units.test.cjs
- check.hpp
- Prompt parts
- package.json
- safe-git.test.cjs
- merge-units.test.cjs
- final-report.cjs
- content.test.ts
- Cloud and Deployment Hunting
- archiveUrl
- HTTP-Protocol and Authentication Hunting
- visual.ts
- Desktop, Mobile, and Local IPC Hunting
- Diff review mode
- run-agents.test.cjs
- review-schema.json
- 28.ts
- Vulnerability Hunting
- 06.ts
- react
- AI, LLM, and Agent Hunting
- Client-Side and Browser Hunting
- Data Isolation and Lifecycle Hunting
- Memory Safety, Binary, and Kernel Hunting
- Protocols, RPC, and Messaging Hunting
- Resource Exhaustion and Availability Hunting
- flow-canvas.tsx
- dependencies
- import.test.ts
- type
- Supply Chain and Release Hunting
- diff-review/examples/github-actions.yml
- env
- Security review of one change
- Security review of one change
- Validation, Structured Output, Verification, and Reporting
- scripts
- Writing an answer
- token-bucket.tsx
- steps
- Cross-unit pass of a security audit
- Security review of one unit of code
- Conceptly MVP design
- ATTACK-CLASSES.md
- with
- [...rest]/page.tsx
- set
- comment
- review
- .between
- items
- Second check of security findings on one change
- Security context: <organisation or repository name>
- Reconnaissance
- Threat model file
- Chain step of a security audit
- Dependency parser of untrusted input
- Entry-point review of one peer group
- Lifecycle review of one state family
- Variant search for one defect
- Second check of security findings from an audit
- eslint.config.mjs
- env
- create-fixture.sh
- document-model.tsx
- Entry-point inventory of a security audit
- Lifecycle inventory of a security audit
- @playwright/test
- 34.ts
- AGENTS.md
- change
- confidence
- line
- severity
- Coverage of a sparse checkout
- title
- candidate-rules.md
- .letters
- Core principles
- fetchSources
- 40.ts
- 21.ts
- 26.ts
- 25.ts
- 38.ts
- 43.ts
- SlowCache
- host-contract.test.cjs
- 20.ts
- 30.ts
- 22.ts
- 33.ts
- omp-source.test.py
- dsa-21.cpp
- 45.ts
- Delegation to subagents
- dsa-23.cpp
- 32.ts
- 41.ts
- 48.ts
- runSelfTest
- dsa-26.cpp
- main
- bruteForce
- dsa-14.cpp
- dsa-30.cpp
- bruteForce
- zod
- record
- main
- pathTo
- bruteForce
- main

## God Nodes (most connected - your core abstractions)
1. `text()` - 196 edges
2. `frame()` - 134 edges
3. `array()` - 76 edges
4. `range()` - 64 edges
5. `AnswerInput` - 56 edges
6. `vars()` - 53 edges
7. `trace()` - 51 edges
8. `cite()` - 51 edges
9. `FrameInput` - 50 edges
10. `react` - 43 edges

## Surprising Connections (you probably didn't know these)
- `Visuals` --references--> `array()`  [INFERRED]
  docs/writing-answers.md → src/content/answers/builders.ts
- `Visuals` --references--> `trace()`  [INFERRED]
  docs/writing-answers.md → src/content/answers/builders.ts
- `Writing an answer` --references--> `AnswerInput`  [INFERRED]
  docs/writing-answers.md → src/domain/answer.ts
- `Parts` --references--> `withParts()`  [INFERRED]
  .claude/skills/security-audit/UNIT-REVIEW.md → .claude/skills/security-audit/attack-classes.cjs
- `Visuals` --references--> `stack()`  [INFERRED]
  docs/writing-answers.md → src/content/answers/builders.ts

## Import Cycles
- 2-file cycle: `.claude/skills/security-audit/attack-classes.cjs -> .claude/skills/security-audit/diff-review/gate.cjs -> .claude/skills/security-audit/attack-classes.cjs`

## Hyperedges (group relationships)
- **Required DSA Question Structure** — claude_problem_statement, claude_problem_breakdown, claude_solution_approach_thinking_process, claude_hidden_c_reference_solution [EXTRACTED 1.00]
- **Six Question Categories** — claude_data_structures_algorithms_problem_solving, claude_object_oriented_programming, claude_system_design, claude_database_design, claude_web_application_security, claude_api_design_optimization_devops_testing_deployment_monitoring [EXTRACTED 1.00]
- **Visual Learning Toolkit** — claude_interactive_diagrams, claude_visual_analogies, claude_step_by_step_visual_explanations, claude_educational_animations [INFERRED 0.95]

## Communities (161 total, 14 thin omitted)

### Community 0 - "CLAUDE.md — Conceptly"
Cohesion: 0.06
Nodes (46): CLAUDE.md — Conceptly, Accessibility (WCAG 2.2 AA), Answer Content Structure, Category: API Design, Optimization, DevOps, Testing, Deployment & Monitoring, Bilingual Content (English & Bengali), C++ Code Viewer, graphify Skill (/graphify trigger), Cloudflare Security Audit Skill (+38 more)

### Community 1 - "frame"
Cohesion: 0.06
Nodes (66): array(), frame(), range(), record(), panels(), answer, isLetterOrDigit(), nameOf() (+58 more)

### Community 2 - "validate-coverage-ledger.cjs"
Cohesion: 0.05
Nodes (80): artifactFileProblem(), ASSIGNED_STATUSES, ATTEMPT_FIELDS, ATTEMPT_STATUSES, canonicalCoverageId(), collectUnitErrors(), createErrorList(), crossChecks() (+72 more)

### Community 3 - "validate-findings.cjs"
Cohesion: 0.05
Nodes (71): canonicalKey(), append(), encode(), codePointLength(), collect(), collectDataLimitErrors(), collectFindingSemanticErrors(), collectSchemaErrors() (+63 more)

### Community 4 - "trace-player.tsx"
Cohesion: 0.08
Nodes (55): motion, ArrayPanel(), isWide(), edgeId(), elements(), Graph, GraphPanel(), paint() (+47 more)

### Community 5 - "fill"
Cohesion: 0.09
Nodes (42): CategoryPage(), ensureStatic, generateMetadata(), loadCategory(), Props, ensureStatic, generateMetadata(), Props (+34 more)

### Community 6 - "steps"
Cohesion: 0.05
Nodes (42): defaults, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, run (+34 more)

### Community 7 - "run-agents.cjs"
Cohesion: 0.08
Nodes (30): agentConfig(), agyRecordedEffort(), agyStartupChain, checkOpenCodeModel(), childProcess, crypto, effortOf(), EXIT (+22 more)

### Community 8 - "plan-units.cjs"
Cohesion: 0.07
Nodes (54): configRoutes(), git(), trackedFiles(), findThreatModelPath(), focusThreatModel(), gitTarget(), rethrowRefused(), sameFile() (+46 more)

### Community 9 - "gate.cjs"
Cohesion: 0.05
Nodes (84): invalidReply(), applyVerdicts(), CHANGES, CHECK_FIELDS, checkLocation(), cleanText(), CONFIDENCES, copilotReply() (+76 more)

### Community 10 - "scan-deps.test.cjs"
Cohesion: 0.06
Nodes (32): bunLock(), composerLock(), EXIT, gemfileLock(), goMod(), gradleLock(), jsonc(), mixLock() (+24 more)

### Community 11 - "build-packet.cjs"
Cohesion: 0.10
Nodes (39): build(), byteOrder(), changedRanges(), compileGlob(), crypto, DOC_FILE, fence(), formatRanges() (+31 more)

### Community 12 - "advise.cjs"
Cohesion: 0.08
Nodes (33): advise(), containerSigns(), COST, estimate(), execution(), fs, hoursOf(), main() (+25 more)

### Community 13 - "ref_node_path"
Cohesion: 0.07
Nodes (30): cache, configFiles(), filePattern(), FRAMEWORK_LIMITS, frameworkParts(), frameworkSection(), fs, path (+22 more)

### Community 14 - "answer.ts"
Cohesion: 0.07
Nodes (69): ArrayOptions, Cell, Label, map(), Marks, Panel, toValue(), trace() (+61 more)

### Community 15 - "text"
Cohesion: 0.07
Nodes (49): cells(), text(), answer, explainMerge(), record(), markOf(), panels(), show() (+41 more)

### Community 16 - "scan-deps.cjs"
Cohesion: 0.10
Nodes (21): advisories(), behindOf(), CARET, childProcess, CRATES_IO, ECOSYSTEM, fixedVersions(), fs (+13 more)

### Community 17 - "security-diff-review"
Cohesion: 0.06
Nodes (32): expire_in, paths, reports, when, .get-skill, artifacts, job, codequality (+24 more)

### Community 18 - "safe-open.test.cjs"
Cohesion: 0.10
Nodes (24): createOpener(), closeAndThrow(), followLink(), openNoFollow(), openWithIdentityCheck(), openWithoutFollowing(), regularFileRefusal(), defaultOpener (+16 more)

### Community 19 - "omp-source.py"
Cohesion: 0.21
Nodes (8): audit_source(), _format(), _lines(), _matches(), _open(), _parts(), use_audit_roots(), Native OMP reviewers

### Community 20 - "23.ts"
Cohesion: 0.09
Nodes (36): Visuals, queue(), stack(), answer, callsLabel, childrenOf(), draw(), add() (+28 more)

### Community 21 - "cross-unit.test.cjs"
Cohesion: 0.06
Nodes (71): endMarker(), linkFlag(), linksAccepted(), ADVISORIES, advisoryItems(), advisorySeverity(), CHAINS, chosenAdvisories() (+63 more)

### Community 22 - "answer-block.tsx"
Cohesion: 0.11
Nodes (28): AnswerBlock(), Complexity(), Example(), Figure(), List(), Note(), Steps(), Table() (+20 more)

### Community 23 - "build-packet.test.cjs"
Cohesion: 0.09
Nodes (20): classify(), assert, BASE_VARIABLES, commit(), crypto, { execFileSync, spawnSync }, fs, git() (+12 more)

### Community 24 - "merge-units.cjs"
Cohesion: 0.08
Nodes (41): code(), coverageNotes(), dedupe(), md(), renderMarkdown(), linkReport(), renderReport(), coverageText() (+33 more)

### Community 25 - "params.ts"
Cohesion: 0.28
Nodes (15): GET(), GET(), GET(), GET(), langQuery, listQuery, parseLang(), parseListQuery() (+7 more)

### Community 26 - "Unit review mode"
Cohesion: 0.08
Nodes (28): Chain step, Companion sections, Cross-unit pass, Dependency check, Dependency parsers, Entry-point pass, Failures, History lens (+20 more)

### Community 27 - "org-context.test.cjs"
Cohesion: 0.11
Nodes (18): contextSection(), crypto, fromText(), fs, ORG_LIMITS, parseContext(), path, readContext() (+10 more)

### Community 28 - "layout.tsx"
Cohesion: 0.08
Nodes (36): contentSecurityPolicy, nextConfig, next, hindSiliguri, jetBrainsMono, RootLayout(), shareTech, viewport (+28 more)

### Community 29 - "attack-classes.cjs"
Cohesion: 0.10
Nodes (36): blockWords(), candidateRules(), classBlock(), codeWords(), COMPANION_FILES, COMPANION_LIMITS, companionCache, companionParts() (+28 more)

### Community 30 - "safe-git.cjs"
Cohesion: 0.13
Nodes (21): configEnv(), discoveryRoot(), DRIVER_KEYS, driverOverrides(), { execFileSync }, FIXED_CONFIG, FIXED_ENV, fs (+13 more)

### Community 31 - "question-repository.ts"
Cohesion: 0.12
Nodes (17): AnsweredQuestion, answerSchema, AnswerSummary, PublicAnswer, Solution, CategorySlug, questionSchema, createBundledQuestionRepository() (+9 more)

### Community 32 - "Security Audit"
Cohesion: 0.13
Nodes (15): Anti-patterns, Choose a workflow, Cost budget, Coverage and prior runs, Operating modes, Platform terminology, Promotion procedure, Run profiles and scope (+7 more)

### Community 33 - "security-unit-review"
Cohesion: 0.09
Nodes (22): exit_codes, access, expire_in, paths, when, .get-skill, if, security-unit-review (+14 more)

### Community 34 - "run"
Cohesion: 0.38
Nodes (7): lockedPackages(), main(), parseArgs(), render(), run(), sizeText(), fetchZip()

### Community 35 - "Framework and server security defaults"
Cohesion: 0.09
Nodes (21): Caddy, Cloudflare API in CI, Cloudflare Pages and static assets, Cloudflare Workers runtime, Cloudflare Workers services, Cloudflare Workers (wrangler), cloudflared, Django (+13 more)

### Community 36 - "target-files.test.cjs"
Cohesion: 0.13
Nodes (17): assert, assertStop(), canaryFiles(), crypto, diffRepo(), { execFileSync, spawnSync }, fs, git() (+9 more)

### Community 37 - "db/import-content.ts"
Cohesion: 0.21
Nodes (20): mongodb, server-only, main(), Answer, Question, loadBundledContent(), connect(), getCollections() (+12 more)

### Community 38 - "jwt-inspector.tsx"
Cohesion: 0.22
Nodes (10): CheckLine(), Copy, COPY, decoded(), JwtInspectorVisual(), Part, PART_COLORS, PARTS (+2 more)

### Community 39 - "[slug]/page.tsx"
Cohesion: 0.09
Nodes (26): shiki@^4.8.2, shiki, AnswerBody(), ensureStatic, generateMetadata(), generateStaticParams(), loadQuestion(), Props (+18 more)

### Community 40 - "visuals.test.tsx"
Cohesion: 0.08
Nodes (30): FlowDiagram(), BudgetChart(), Chart, Copy, COPY, CURVES, duration(), show() (+22 more)

### Community 41 - "collect"
Cohesion: 0.18
Nodes (19): allPypi(), collect(), directNames(), isCratesIo(), isPrivate(), isPublicNpmRegistry(), mavenPrivate(), npmPrivate() (+11 more)

### Community 42 - "solution-panel.tsx"
Cohesion: 0.15
Nodes (22): lucide-react, fetchSolution(), LoadState, RevealedCode(), SolutionPanel(), SolutionProps, ThinkingClock(), keyFor() (+14 more)

### Community 43 - "properties"
Cohesion: 0.11
Nodes (19): type, type, type, type, type, type, properties, type (+11 more)

### Community 44 - "token-bucket.tsx"
Cohesion: 0.21
Nodes (13): cell(), COPY, CUSTOMERS, KEYWORDS, ORDERS, SourceTable(), SqlJoinsVisual(), Customer (+5 more)

### Community 45 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 46 - "plan-units.test.cjs"
Cohesion: 0.12
Nodes (11): parseArgs(), assert, { execFileSync, spawnSync }, fs, MODEL, os, path, plan() (+3 more)

### Community 47 - "check.hpp"
Cohesion: 0.07
Nodes (11): main(), main(), bruteForce(), main(), main(), main(), main(), throwsOutOfRange() (+3 more)

### Community 48 - "Prompt parts"
Cohesion: 0.08
Nodes (24): BUDGET_RULE, CANDIDATE, CONDITIONAL, CONFIDENCE, CONTROL_EXISTS, DATA_RULE, DIFF_SEVERITY, FINDING (+16 more)

### Community 49 - "package.json"
Cohesion: 0.08
Nodes (34): devDependencies, jsdom@^31.3.0, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.15, tsx@^4.23.16, @types/d3-hierarchy@^3.1.7 (+26 more)

### Community 50 - "safe-git.test.cjs"
Cohesion: 0.16
Nodes (14): assert, assertAllStop(), { execFileSync, spawnSync }, filesWithCanary(), fs, git(), hostileConfig(), movedWorktree() (+6 more)

### Community 51 - "merge-units.test.cjs"
Cohesion: 0.14
Nodes (12): parseArgs(), assert, FILES, fs, os, path, planOf(), resultsOf() (+4 more)

### Community 52 - "final-report.cjs"
Cohesion: 0.27
Nodes (15): build(), fs, lenses(), main(), mergeRuns(), outranks(), parseArgs(), path (+7 more)

### Community 53 - "content.test.ts"
Cohesion: 0.09
Nodes (16): SOURCE, SourceQuestion, CATEGORIES, Category, CATEGORY_SLUGS, CategorySection, QUESTIONS_PER_CATEGORY, TOTAL_QUESTIONS (+8 more)

### Community 54 - "Cloud and Deployment Hunting"
Cohesion: 0.15
Nodes (13): Cloud and Deployment Hunting, Configuration and secret lifecycle attack classes (subagent_type: `general`), Container and orchestration attack classes (subagent_type: `general`), Core discipline (include in every agent prompt for this domain), Ingress, network, and control-plane attack classes (subagent_type: `general`), Managed storage, events, and edge attack classes (subagent_type: `general`), More attack classes (subagent_type: `general`), Name and route ownership attack classes (subagent_type: `general`) (+5 more)

### Community 55 - "archiveUrl"
Cohesion: 0.29
Nodes (13): archiveSizes(), archiveUrl(), assertSafe(), getJson(), getText(), goEscape(), latest(), mavenPath() (+5 more)

### Community 56 - "HTTP-Protocol and Authentication Hunting"
Cohesion: 0.15
Nodes (13): API-key and mTLS attack classes (subagent_type: `general`), Authentication-coverage attack classes (subagent_type: `general`), Browser-session attack classes (subagent_type: `general`), Core discipline (include in every agent prompt for this domain), Federated-identity attack classes (subagent_type: `general`), HTTP framing and cache attack classes (subagent_type: `general`), HTTP-Protocol and Authentication Hunting, MFA, passkey, and account-transition attack classes (subagent_type: `general`) (+5 more)

### Community 57 - "visual.ts"
Cohesion: 0.08
Nodes (27): arrayPanel, cell, cellValue, checkIds(), flowStep, flowVisual, frameSchema, graphPanel (+19 more)

### Community 58 - "Desktop, Mobile, and Local IPC Hunting"
Cohesion: 0.18
Nodes (11): Application-state and device-lifecycle attack classes (subagent_type: `general`), Core discipline (include in every agent prompt for this domain), Deep-link, callback, and navigation attack classes (subagent_type: `general`), Desktop, Mobile, and Local IPC Hunting, Local IPC and exported-component attack classes (subagent_type: `general`), More attack classes (subagent_type: `general`), Privileged-helper and local-file attack classes (subagent_type: `general`), Universal moves (apply across the above) (+3 more)

### Community 59 - "Diff review mode"
Cohesion: 0.17
Nodes (12): Companion classes and framework defaults, Diff budget, Diff review mode, Gate policy, Inside an existing reviewer, Known findings, Limits, Optional second check (+4 more)

### Community 60 - "run-agents.test.cjs"
Cohesion: 0.11
Nodes (16): agyEffortArgs(), agySettings(), HARNESSES, killTree(), runAgent(), agySelfTest(), assert, base (+8 more)

### Community 61 - "review-schema.json"
Cohesion: 0.17
Nodes (11): additionalProperties, type, properties, notes, threat_model_updates, required, $schema, items (+3 more)

### Community 62 - "28.ts"
Cohesion: 0.16
Nodes (19): answer, binary(), bitRow(), bitsOf(), PLACES, record(), recordColumns(), panel() (+11 more)

### Community 63 - "Vulnerability Hunting"
Cohesion: 0.17
Nodes (11): Core hunting method — include in every hunter prompt, Core validation rules — include in every hunter prompt, Coverage-critic waves, Local validation boundaries, Parent consolidation and ledger update, Phase 2: Run coverage-led hunting waves, Promotion procedure, Prompt layout (+3 more)

### Community 64 - "06.ts"
Cohesion: 0.13
Nodes (13): answer, draw(), idOf(), ListState, newList(), record(), recordLostList(), answer (+5 more)

### Community 65 - "react"
Cohesion: 0.05
Nodes (78): react, Paper(), Base62EncoderVisual(), COPY, Id, IDS, Player(), BinarySearchVisual() (+70 more)

### Community 66 - "AI, LLM, and Agent Hunting"
Cohesion: 0.20
Nodes (10): AI, LLM, and Agent Hunting, Context, retrieval, and memory attack classes (subagent_type: `general`), Core discipline (include in every agent prompt for this domain), MCP and sub-agent trust classes (subagent_type: `general`), More attack classes (subagent_type: `general`), Output and disclosure attack classes (subagent_type: `general`), Tool and action attack classes (subagent_type: `general`), Universal moves (apply across the above) (+2 more)

### Community 67 - "Client-Side and Browser Hunting"
Cohesion: 0.18
Nodes (11): Client-Side and Browser Hunting, Core discipline (include in every agent prompt for this domain), Cross-origin messaging and network attack classes (subagent_type: `general`), Cross-site information leak classes (subagent_type: `general`), DOM and object-state attack classes (subagent_type: `general`), More attack classes (subagent_type: `general`), Service-worker and browser-storage attack classes (subagent_type: `general`), UI-redress and navigation attack classes (subagent_type: `general`) (+3 more)

### Community 68 - "Data Isolation and Lifecycle Hunting"
Cohesion: 0.18
Nodes (10): Core discipline (include in every agent prompt for this domain), Data Isolation and Lifecycle Hunting, Deletion, revocation, and lifecycle attack classes (subagent_type: `general`), Derived-data and disclosure attack classes (subagent_type: `general`), Export, backup, restore, and migration attack classes (subagent_type: `general`), More attack classes (subagent_type: `general`), Tenant and object-isolation attack classes (subagent_type: `general`), Universal moves (apply across the above) (+2 more)

### Community 69 - "Memory Safety, Binary, and Kernel Hunting"
Cohesion: 0.17
Nodes (11): Binary loading and runtime attack classes (subagent_type: `general`), Bounds, integer, and representation attack classes (subagent_type: `general`), Core discipline (include in every agent prompt for this domain), FFI and ABI attack classes (subagent_type: `general`), Kernel and privileged-interface attack classes (subagent_type: `general`), Lifetime, type, and concurrency attack classes (subagent_type: `general`), Memory Safety, Binary, and Kernel Hunting, More attack classes (subagent_type: `general`) (+3 more)

### Community 70 - "Protocols, RPC, and Messaging Hunting"
Cohesion: 0.18
Nodes (10): Broker and queue isolation attack classes (subagent_type: `general`), Core discipline (include in every agent prompt for this domain), Framing, schema, and interpretation attack classes (subagent_type: `general`), More attack classes (subagent_type: `general`), Protocols, RPC, and Messaging Hunting, Replay, ordering, and transaction attack classes (subagent_type: `general`), RPC identity and authorization attack classes (subagent_type: `general`), Universal moves (apply across the above) (+2 more)

### Community 71 - "Resource Exhaustion and Availability Hunting"
Cohesion: 0.18
Nodes (10): Computational amplification attack classes (subagent_type: `general`), Core discipline (include in every agent prompt for this domain), Failure and recovery attack classes (subagent_type: `general`), More attack classes (subagent_type: `general`), Quota and scheduling attack classes (subagent_type: `general`), Resource accumulation attack classes (subagent_type: `general`), Resource Exhaustion and Availability Hunting, Universal moves (apply across the above) (+2 more)

### Community 72 - "flow-canvas.tsx"
Cohesion: 0.11
Nodes (14): @xyflow/react@^13.1.0, @xyflow/react, BOX_STATE, BoxNode, CENTER, edgeTypes, Flow, FlowCanvas() (+6 more)

### Community 73 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, cytoscape@^3.35.1, d3-hierarchy@^3.1.3, d3-scale@^4.0.3, d3-shape@^3.2.1, lucide-react@^1.96.0, mongodb@^8.0.0, motion@^15.0.3 (+10 more)

### Community 74 - "import.test.ts"
Cohesion: 0.16
Nodes (13): vitest, DSA_ANSWERS, ANSWERS, countWords(), toAnswer(), QUESTIONS, questionSlug(), loadAnswer() (+5 more)

### Community 75 - "type"
Cohesion: 0.20
Nodes (10): type, items, type, items, type, known, not_reviewed, threat_model_refs (+2 more)

### Community 76 - "Supply Chain and Release Hunting"
Cohesion: 0.20
Nodes (9): CI and automation attack classes (subagent_type: `general`), Core discipline (include in every agent prompt for this domain), Dependency and build-input attack classes (subagent_type: `general`), More attack classes (subagent_type: `general`), Release and update attack classes (subagent_type: `general`), Supply Chain and Release Hunting, Universal moves (apply across the above), Validation rules (apply before reporting ANY finding here) (+1 more)

### Community 77 - "diff-review/examples/github-actions.yml"
Cohesion: 0.22
Nodes (8): jobs, name, on, pull_request, permissions, actions, contents, types

### Community 78 - "env"
Cohesion: 0.22
Nodes (9): env, BASELINE, BASELINE_WORKFLOW, FAIL_ON, MAX_DIFF_BYTES, REVIEW_AGENT, SECOND_CHECK, SKILL_REF (+1 more)

### Community 79 - "Security review of one change"
Cohesion: 0.22
Nodes (8): Findings of an earlier audit, Method, Output, Rules, Security review of one change, Severity and confidence, Use of the threat model, What counts

### Community 80 - "Security review of one change"
Cohesion: 0.22
Nodes (8): Findings of an earlier audit, Method, Output, Rules, Security review of one change, Severity and confidence, Use of the threat model, What counts

### Community 81 - "Validation, Structured Output, Verification, and Reporting"
Cohesion: 0.22
Nodes (9): Candidate-verifier prompt, `FINDINGS-DETAIL.md`, `NEEDS-VALIDATION.md`, Phase 3: Independently validate every candidate, Phase 4: Write and validate `findings.json`, Phase 5: Verify the final records with fresh eyes, Phase 6: Produce target-neutral reports from final records, `REPORT.md` (+1 more)

### Community 82 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, db:import, dev, lint, start, test, test:e2e (+1 more)

### Community 83 - "Writing an answer"
Cohesion: 0.11
Nodes (17): Bengali, Blocks, C++ solutions, Check, English, Facts first, Structure, Writing an answer (+9 more)

### Community 84 - "token-bucket.tsx"
Cohesion: 0.22
Nodes (12): Action, CONFIG, Copy, COPY, INITIAL, reducer(), State, TokenBucketVisual() (+4 more)

### Community 86 - "steps"
Cohesion: 0.32
Nodes (8): steps, steps, continue-on-error, id, if, name, run, uses

### Community 87 - "Cross-unit pass of a security audit"
Cohesion: 0.25
Nodes (7): 1. Resolve the open items of your packet, 2. Group root causes, 3. Follow state and decisions across units, Cross-unit pass of a security audit, Output, Rules, Severity and confidence

### Community 88 - "Security review of one unit of code"
Cohesion: 0.25
Nodes (7): Entries of an earlier audit, Method, Output, Rules, Security review of one unit of code, Severity and confidence, Use of the threat model

### Community 89 - "Conceptly MVP design"
Cohesion: 0.25
Nodes (7): Approaches considered, Architecture, Conceptly MVP design, Direction, Intent, Known trade-offs, Non-goals

### Community 91 - "with"
Cohesion: 0.29
Nodes (7): with, fetch-depth, name, path, persist-credentials, ref, repository

### Community 93 - "set"
Cohesion: 0.13
Nodes (7): bruteForce(), main(), bruteForce(), main(), Triplet, main(), main()

### Community 94 - "comment"
Cohesion: 0.33
Nodes (6): if, needs, permissions, runs-on, comment, pull-requests

### Community 95 - "review"
Cohesion: 0.33
Nodes (6): review, gate, if, outputs, runs-on, timeout-minutes

### Community 96 - ".between"
Cohesion: 0.18
Nodes (8): Random, engine_, depthByRecursion(), insertRandomly(), main(), collect(), main(), randomTree()

### Community 97 - "items"
Cohesion: 0.33
Nodes (6): items, maxItems, type, additionalProperties, required, findings

### Community 98 - "Second check of security findings on one change"
Cohesion: 0.33
Nodes (5): Method, Output, Rules, Second check of security findings on one change, Severity

### Community 99 - "Security context: <organisation or repository name>"
Cohesion: 0.33
Nodes (5): <Internal channels that carry identity>, Security context: <organisation or repository name>, <Severity rules for shared systems>, <Token and permission model>, <Values that your proxies or gateways set>

### Community 100 - "Reconnaissance"
Cohesion: 0.33
Nodes (6): Architecture summary and companion selection, Deterministic coverage ledger, Phase 1: Map the source and plan coverage, Prior-run input, Reconnaissance, Repository threat model

### Community 101 - "Threat model file"
Cohesion: 0.33
Nodes (6): Content rules, Format, How strong it is, Keep it current, Threat model file, Write the first version

### Community 102 - "Chain step of a security audit"
Cohesion: 0.33
Nodes (5): Chain step of a security audit, Method, Output, Rules, Severity and confidence

### Community 103 - "Dependency parser of untrusted input"
Cohesion: 0.33
Nodes (5): Dependency parser of untrusted input, Method, Output, Rules, Severity and confidence

### Community 104 - "Entry-point review of one peer group"
Cohesion: 0.33
Nodes (5): Entry-point review of one peer group, Method, Output, Rules, Severity and confidence

### Community 105 - "Lifecycle review of one state family"
Cohesion: 0.33
Nodes (5): Lifecycle review of one state family, Method, Output, Rules, Severity and confidence

### Community 106 - "Variant search for one defect"
Cohesion: 0.33
Nodes (5): Method, Output, Rules, Severity and confidence, Variant search for one defect

### Community 107 - "Second check of security findings from an audit"
Cohesion: 0.33
Nodes (5): Method, Output, Rules, Second check of security findings from an audit, Severity

### Community 108 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^10, eslint-config-next@16.5.3, eslint, eslint-config-next

### Community 109 - "env"
Cohesion: 0.40
Nodes (5): DEFAULT_BRANCH, GH_TOKEN, MODEL_API_KEY, PR, env

### Community 110 - "create-fixture.sh"
Cohesion: 0.40
Nodes (4): GIT_ATTR_NOSYSTEM, GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM, create-fixture.sh script

### Community 111 - "document-model.tsx"
Cohesion: 0.17
Nodes (11): Action, ACTIONS, Collection, COLLECTIONS, Copy, COPY, DOCUMENTS, Effect (+3 more)

### Community 112 - "Entry-point inventory of a security audit"
Cohesion: 0.40
Nodes (4): Entry-point inventory of a security audit, Output, Rules, What to list

### Community 113 - "Lifecycle inventory of a security audit"
Cohesion: 0.40
Nodes (4): Lifecycle inventory of a security audit, Output, Rules, What to list

### Community 114 - "@playwright/test"
Cohesion: 0.22
Nodes (5): @playwright/test@^1.66.1, @playwright/test, answered, CATEGORY_PAGES, GROUPS

### Community 115 - "34.ts"
Cohesion: 0.21
Nodes (13): accept(), answer, earliestEnd(), Meeting, nameOf(), overlap(), record(), show() (+5 more)

### Community 117 - "change"
Cohesion: 0.67
Nodes (3): enum, type, change

### Community 118 - "confidence"
Cohesion: 0.67
Nodes (3): enum, type, confidence

### Community 119 - "line"
Cohesion: 0.67
Nodes (3): minimum, type, line

### Community 120 - "severity"
Cohesion: 0.67
Nodes (3): severity, enum, type

### Community 124 - ".letters"
Cohesion: 0.15
Nodes (8): main(), main(), balancedByDeleting(), main(), main(), bruteForce(), contains(), main()

### Community 125 - "Core principles"
Cohesion: 0.25
Nodes (8): Core principles, Follow the repository's threat model, Recommend the smallest effective source fix, Require a boundary and result, Respect source visibility, Separate priority from certainty, Use bounded local evidence, Use the organisation context file

### Community 126 - "fetchSources"
Cohesion: 0.40
Nodes (5): childOf(), fetchSources(), isLink(), removeSpecialFiles(), sourceDirName()

### Community 128 - "40.ts"
Cohesion: 0.17
Nodes (14): answer, EDGES, graphPanel(), GraphView, joinBn(), joinEn(), NEIGHBORS, NODES (+6 more)

### Community 129 - "21.ts"
Cohesion: 0.20
Nodes (13): acceptedText(), answer, DrawnNodes, drawnNodes(), visit(), DUPLICATE, HIDDEN, record() (+5 more)

### Community 130 - "26.ts"
Cohesion: 0.23
Nodes (13): answer, INPUT, Item, label(), labels(), [LEFT, RIGHT], merge(), recordMerge() (+5 more)

### Community 131 - "25.ts"
Cohesion: 0.24
Nodes (11): allNodes(), answer, Choices, chosen(), describe(), FLAGS, list(), record() (+3 more)

### Community 132 - "38.ts"
Cohesion: 0.22
Nodes (11): answer, chain(), listPanel(), ListView, nodeId(), READ_VALUES, recordAccess(), state() (+3 more)

### Community 133 - "43.ts"
Cohesion: 0.31
Nodes (12): answer, bucketPanel(), fill(), hashOf(), loadOf(), probe(), recordBadHash(), panels() (+4 more)

### Community 134 - "SlowCache"
Cohesion: 0.23
Nodes (4): main(), SlowCache, capacity_, items_

### Community 135 - "host-contract.test.cjs"
Cohesion: 0.17
Nodes (10): HOST_INSTRUCTIONS, hostMethod(), assert, fs, headings, method, path, test (+2 more)

### Community 136 - "20.ts"
Cohesion: 0.22
Nodes (10): answer, childrenText(), DrawnNodes, drawnNodes(), visit(), record(), draw(), SAMPLE (+2 more)

### Community 137 - "30.ts"
Cohesion: 0.24
Nodes (9): answer, listBn(), modulesEn(), nodeId(), Pair, Point, record(), graph() (+1 more)

### Community 138 - "22.ts"
Cohesion: 0.31
Nodes (9): answer, nameOf(), panels(), isCounted(), markOf(), marksFor(), record(), TREE (+1 more)

### Community 139 - "33.ts"
Cohesion: 0.33
Nodes (8): answer, Cursor, letterOf(), nameOf(), record(), show(), markOf(), smallestFirst()

### Community 141 - "dsa-21.cpp"
Cohesion: 0.42
Nodes (5): allAbove(), allBelow(), fitsDefinition(), insert(), main()

### Community 142 - "45.ts"
Cohesion: 0.33
Nodes (7): AFTER_INSERT, answer, HEAP, heapPanels(), parentOf(), recordHeapInsert(), recordHeapRemove()

### Community 143 - "Delegation to subagents"
Cohesion: 0.25
Nodes (8): Ask the user first, Delegation to subagents, Notes for each harness, Save a reply unchanged, Script: `delegate/run-agents.cjs`, Six-phase audit, The limits of each agent, When you cannot start a subagent

### Community 144 - "dsa-23.cpp"
Cohesion: 0.36
Nodes (5): countWithSets(), main(), Grid, main(), simulate()

### Community 145 - "32.ts"
Cohesion: 0.54
Nodes (7): answer, quote(), quotedBn(), quotedEn(), record(), show(), showFailed()

### Community 146 - "41.ts"
Cohesion: 0.39
Nodes (7): answer, middle(), NUMS, panels(), recordLowEqualsMid(), recordMissedElement(), Search

### Community 147 - "48.ts"
Cohesion: 0.36
Nodes (7): answer, Call, callTree(), flatten(), recordCalls(), snapshot(), visit()

### Community 148 - "runSelfTest"
Cohesion: 0.48
Nodes (7): firstErrorLine(), probeFindings(), runSelfTest(), saysOk(), stepBody(), stepLine(), stepPattern()

### Community 149 - "dsa-26.cpp"
Cohesion: 0.53
Nodes (3): compare(), main(), same()

### Community 150 - "main"
Cohesion: 0.53
Nodes (3): joinAndSort(), main(), same()

### Community 151 - "bruteForce"
Cohesion: 0.47
Nodes (3): bruteForce(), Groups, main()

### Community 152 - "dsa-14.cpp"
Cohesion: 0.47
Nodes (3): bruteForce(), main(), operator==()

### Community 153 - "dsa-30.cpp"
Cohesion: 0.67
Nodes (4): isValid(), main(), orderExists(), Pairs

### Community 155 - "zod"
Cohesion: 0.40
Nodes (4): zod, envSchema, optionalString, ServerEnv

### Community 156 - "record"
Cohesion: 0.40
Nodes (4): coinsEn(), record(), table(), show()

## Ambiguous Edges - Review These
- `graphify Knowledge Graph Rules` → `Gratify`  [AMBIGUOUS]
  CLAUDE.md · relation: conceptually_related_to

## Knowledge Gaps
- **24 isolated node(s):** `GIT_CONFIG_NOSYSTEM`, `GIT_CONFIG_GLOBAL`, `GIT_ATTR_NOSYSTEM`, `engine_`, `capacity_` (+19 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1251 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Unit review mode` connect `Unit review mode` to `SKILL.md`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `text()` (e.g. with `answer.ts` and `visual.ts`) actually correct?**
  _`text()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `GIT_CONFIG_NOSYSTEM`, `GIT_CONFIG_GLOBAL`, `GIT_ATTR_NOSYSTEM` to the rest of the system?**
  _24 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `CLAUDE.md — Conceptly` be split into smaller, more focused modules?**
  _Cohesion score 0.05870020964360587 - nodes in this community are weakly interconnected._
- **Why does `Limits` connect `Unit review mode` to `21.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `frame` be split into smaller, more focused modules?**
  _Cohesion score 0.057297297297297295 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `graphify Knowledge Graph Rules` and `Gratify`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._