# Graph Report - Conceptly  (2026-12-24)

## Corpus Check
- 203 files · ~302,861 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .ico 1)

## Summary
- 2239 nodes · 4656 edges · 131 communities (121 shown, 10 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 249 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- CLAUDE.md — Conceptly
- binary-search.tsx
- validate-coverage-ledger.cjs
- validate-findings.test.cjs
- target-files.cjs
- [slug]/page.tsx
- steps
- run-agents.cjs
- plan-units.cjs
- gate.cjs
- scan-deps.test.cjs
- build-packet.cjs
- advise.cjs
- ref_node_path
- question.ts
- localized.ts
- scan-deps.cjs
- security-diff-review
- safe-open.test.cjs
- omp-source.py
- gate.test.cjs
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
- repositories/index.ts
- Explanation
- queries.ts
- writeDepParsers
- collect
- solution-panel.tsx
- properties
- token-bucket.tsx
- compilerOptions
- plan-units.test.cjs
- bracket-stack.tsx
- Prompt parts
- devDependencies
- safe-git.test.cjs
- merge-units.test.cjs
- final-report.cjs
- validate-findings.cjs
- Cloud and Deployment Hunting
- archiveUrl
- HTTP-Protocol and Authentication Hunting
- [lang]/page.tsx
- Desktop, Mobile, and Local IPC Hunting
- Diff review mode
- cleanText
- review-schema.json
- framework-defaults.cjs
- Vulnerability Hunting
- package.json
- react
- AI, LLM, and Agent Hunting
- Client-Side and Browser Hunting
- Data Isolation and Lifecycle Hunting
- Memory Safety, Binary, and Kernel Hunting
- Protocols, RPC, and Messaging Hunting
- Resource Exhaustion and Availability Hunting
- safe-open.cjs
- dependencies
- release-rollback.tsx
- type
- Supply Chain and Release Hunting
- diff-review/examples/github-actions.yml
- env
- Security review of one change
- Security review of one change
- Validation, Structured Output, Verification, and Reporting
- scripts
- Conceptly
- token-bucket.tsx
- steps
- Cross-unit pass of a security audit
- Security review of one unit of code
- Conceptly MVP design
- ATTACK-CLASSES.md
- with
- [...rest]/page.tsx
- validate
- comment
- review
- i18n/index.ts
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
- base62-encoder.tsx
- AGENTS.md
- change
- confidence
- line
- severity
- Coverage of a sparse checkout
- title
- candidate-rules.md
- class-explosion.tsx
- Core principles
- fetchSources
- enforceJsonTextLimits
- tsx@^4.23.16
- @types/node@^24.19.5

## God Nodes (most connected - your core abstractions)
1. `cleanText()` - 36 edges
2. `react` - 33 edges
3. `build()` - 31 edges
4. `build()` - 30 edges
5. `Lang` - 29 edges
6. `Explanation()` - 28 edges
7. `fill()` - 26 edges
8. `formatNumber()` - 24 edges
9. `Choices()` - 23 edges
10. `merge()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `Native OMP reviewers` --references--> `audit_source()`  [INFERRED]
  .claude/skills/security-audit/DELEGATION.md → .claude/skills/security-audit/delegate/omp-source.py
- `Quick start` --references--> `sameDefect()`  [INFERRED]
  .claude/skills/security-audit/UNIT-REVIEW.md → .claude/skills/security-audit/unit-review/merge-units.cjs
- `Repeated runs` --references--> `sameDefect()`  [INFERRED]
  .claude/skills/security-audit/UNIT-REVIEW.md → .claude/skills/security-audit/unit-review/merge-units.cjs
- `Second unit pass` --references--> `sameDefect()`  [INFERRED]
  .claude/skills/security-audit/UNIT-REVIEW.md → .claude/skills/security-audit/unit-review/merge-units.cjs
- `Prompt parts` --references--> `withParts()`  [INFERRED]
  .claude/skills/security-audit/prompt-parts.md → .claude/skills/security-audit/attack-classes.cjs

## Import Cycles
- 2-file cycle: `.claude/skills/security-audit/attack-classes.cjs -> .claude/skills/security-audit/diff-review/gate.cjs -> .claude/skills/security-audit/attack-classes.cjs`

## Hyperedges (group relationships)
- **Required DSA Question Structure** — claude_problem_statement, claude_problem_breakdown, claude_solution_approach_thinking_process, claude_hidden_c_reference_solution [EXTRACTED 1.00]
- **Six Question Categories** — claude_data_structures_algorithms_problem_solving, claude_object_oriented_programming, claude_system_design, claude_database_design, claude_web_application_security, claude_api_design_optimization_devops_testing_deployment_monitoring [EXTRACTED 1.00]
- **Visual Learning Toolkit** — claude_interactive_diagrams, claude_visual_analogies, claude_step_by_step_visual_explanations, claude_educational_animations [INFERRED 0.95]

## Communities (131 total, 10 thin omitted)

### Community 0 - "CLAUDE.md — Conceptly"
Cohesion: 0.06
Nodes (46): CLAUDE.md — Conceptly, Accessibility (WCAG 2.2 AA), Answer Content Structure, Category: API Design, Optimization, DevOps, Testing, Deployment & Monitoring, Bilingual Content (English & Bengali), C++ Code Viewer, graphify Skill (/graphify trigger), Cloudflare Security Audit Skill (+38 more)

### Community 1 - "binary-search.tsx"
Cohesion: 0.18
Nodes (11): BinarySearchVisual(), Copy, COPY, Player(), Target, TARGETS, VALUES, useStepper() (+3 more)

### Community 2 - "validate-coverage-ledger.cjs"
Cohesion: 0.05
Nodes (80): artifactFileProblem(), ASSIGNED_STATUSES, ATTEMPT_FIELDS, ATTEMPT_STATUSES, canonicalCoverageId(), collectUnitErrors(), createErrorList(), crossChecks() (+72 more)

### Community 3 - "validate-findings.test.cjs"
Cohesion: 0.09
Nodes (26): LIMITS, assert, childEnv(), cliOutput(), confirmed(), errorsFor(), evidence(), fs (+18 more)

### Community 4 - "target-files.cjs"
Cohesion: 0.15
Nodes (17): configRoutes(), fs, isInside(), LinksFound, linksSkipped(), linkStop(), openTarget(), path (+9 more)

### Community 5 - "[slug]/page.tsx"
Cohesion: 0.13
Nodes (29): CategoryPage(), ensureStatic, generateMetadata(), loadCategory(), Props, ensureStatic, Props, QuestionBankPage() (+21 more)

### Community 6 - "steps"
Cohesion: 0.05
Nodes (42): defaults, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, run (+34 more)

### Community 7 - "run-agents.cjs"
Cohesion: 0.05
Nodes (53): agentConfig(), agyEffortArgs(), agyRecordedEffort(), agySettings(), agyStartupChain, checkOpenCodeModel(), childProcess, crypto (+45 more)

### Community 8 - "plan-units.cjs"
Cohesion: 0.10
Nodes (36): trackedFiles(), findThreatModelPath(), focusThreatModel(), linkTarget(), visible(), rethrowRefused(), linkSummary(), build() (+28 more)

### Community 9 - "gate.cjs"
Cohesion: 0.09
Nodes (40): invalidReply(), CHECK_FIELDS, copilotReply(), crypto, embeddedObjects(), ENTITIES, extractObject(), fingerprint() (+32 more)

### Community 10 - "scan-deps.test.cjs"
Cohesion: 0.06
Nodes (32): bunLock(), composerLock(), EXIT, gemfileLock(), goMod(), gradleLock(), jsonc(), mixLock() (+24 more)

### Community 11 - "build-packet.cjs"
Cohesion: 0.10
Nodes (37): build(), byteOrder(), changedRanges(), compileGlob(), crypto, DOC_FILE, fence(), formatRanges() (+29 more)

### Community 12 - "advise.cjs"
Cohesion: 0.08
Nodes (31): advise(), containerSigns(), COST, estimate(), execution(), fs, git(), hoursOf() (+23 more)

### Community 13 - "ref_node_path"
Cohesion: 0.07
Nodes (28): HOST_INSTRUCTIONS, assert, fs, headings, method, path, test, text (+20 more)

### Community 14 - "question.ts"
Cohesion: 0.09
Nodes (28): line, PartOf, SCENES, shape, stroke, binarySearch, cicdDeployment, BUNDLED (+20 more)

### Community 15 - "localized.ts"
Cohesion: 0.25
Nodes (11): contentSecurityPolicy, nextConfig, lucide-react, next, LanguageSwitch(), rememberLang(), routes, isLocalizedText() (+3 more)

### Community 16 - "scan-deps.cjs"
Cohesion: 0.10
Nodes (21): advisories(), behindOf(), CARET, childProcess, CRATES_IO, ECOSYSTEM, fixedVersions(), fs (+13 more)

### Community 17 - "security-diff-review"
Cohesion: 0.06
Nodes (32): expire_in, paths, reports, when, .get-skill, artifacts, job, codequality (+24 more)

### Community 18 - "safe-open.test.cjs"
Cohesion: 0.12
Nodes (9): assert, fs, opener(), os, path, POSIX_FLAGS, silentOpener(), { spawnSync } (+1 more)

### Community 19 - "omp-source.py"
Cohesion: 0.08
Nodes (17): audit_source(), _format(), _lines(), _matches(), _open(), _parts(), OmpSourceTest, use_audit_roots() (+9 more)

### Community 20 - "gate.test.cjs"
Cohesion: 0.08
Nodes (23): CHANGES, CONFIDENCES, LIMITS, SEVERITIES, assert, evaluateFindings(), finding(), fs (+15 more)

### Community 21 - "cross-unit.test.cjs"
Cohesion: 0.06
Nodes (53): ADVISORIES, advisoryItems(), advisorySeverity(), CHAINS, chosenAdvisories(), chunk(), collectItems(), DEP_PARSERS (+45 more)

### Community 22 - "answer-block.tsx"
Cohesion: 0.25
Nodes (15): AnswerBlock(), Figure(), List(), Note(), Steps(), Table(), Tradeoffs(), Paper() (+7 more)

### Community 23 - "build-packet.test.cjs"
Cohesion: 0.10
Nodes (20): classify(), assert, BASE_VARIABLES, commit(), crypto, { execFileSync, spawnSync }, fs, git() (+12 more)

### Community 24 - "merge-units.cjs"
Cohesion: 0.11
Nodes (29): code(), coverageNotes(), md(), renderMarkdown(), renderReport(), BASELINE_FIELDS, BLAST_RADIUS, CHECK_FACTS (+21 more)

### Community 25 - "params.ts"
Cohesion: 0.20
Nodes (20): GET(), GET(), GET(), GET(), CATEGORY_SLUGS, localize(), questionSlugSchema, langQuery (+12 more)

### Community 26 - "Unit review mode"
Cohesion: 0.08
Nodes (26): Chain step, Companion sections, Cross-unit pass, Dependency check, Dependency parsers, Entry-point pass, Failures, History lens (+18 more)

### Community 27 - "org-context.test.cjs"
Cohesion: 0.12
Nodes (19): codeWords(), contextSection(), crypto, fromText(), fs, ORG_LIMITS, parseContext(), path (+11 more)

### Community 28 - "layout.tsx"
Cohesion: 0.11
Nodes (20): generateMetadata(), hindSiliguri, jetBrainsMono, RootLayout(), shareTech, viewport, Logo(), SiteFooter() (+12 more)

### Community 29 - "attack-classes.cjs"
Cohesion: 0.10
Nodes (32): blockWords(), candidateRules(), classBlock(), COMPANION_FILES, COMPANION_LIMITS, companionCache, companionParts(), companionScores() (+24 more)

### Community 30 - "safe-git.cjs"
Cohesion: 0.13
Nodes (22): configEnv(), discoveryRoot(), DRIVER_KEYS, driverOverrides(), { execFileSync }, FIXED_CONFIG, FIXED_ENV, fs (+14 more)

### Community 31 - "question-repository.ts"
Cohesion: 0.13
Nodes (17): QUESTIONS, CategorySlug, PublicQuestion, questionSchema, QuestionSummary, Solution, getQuestionsCollection(), readEnv() (+9 more)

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
Nodes (16): assert, assertStop(), canaryFiles(), crypto, diffRepo(), { execFileSync, spawnSync }, fs, git() (+8 more)

### Community 37 - "repositories/index.ts"
Cohesion: 0.21
Nodes (14): mongodb, server-only, zod, main(), Question, connect(), QUESTIONS_COLLECTION, store (+6 more)

### Community 38 - "Explanation"
Cohesion: 0.10
Nodes (25): secondaryButton, Choice, Choices(), Explanation(), Copy, COPY, IdempotencyLabVisual(), Mode (+17 more)

### Community 39 - "queries.ts"
Cohesion: 0.09
Nodes (18): vitest, CATEGORIES, Category, QUESTIONS_PER_CATEGORY, Localize, LocalizedText, ANALOGY_SCENES, CodeLanguage (+10 more)

### Community 40 - "writeDepParsers"
Cohesion: 0.26
Nodes (22): render(), reviewerSection(), endMarker(), linkFlag(), linksAccepted(), contextName(), entryReplies(), itemBlocks() (+14 more)

### Community 41 - "collect"
Cohesion: 0.18
Nodes (19): allPypi(), collect(), directNames(), isCratesIo(), isPrivate(), isPublicNpmRegistry(), mavenPrivate(), npmPrivate() (+11 more)

### Community 42 - "solution-panel.tsx"
Cohesion: 0.15
Nodes (22): CodeBlock(), fetchSolution(), LoadState, RevealedCode(), SolutionPanel(), SolutionProps, ThinkingClock(), keyFor() (+14 more)

### Community 43 - "properties"
Cohesion: 0.11
Nodes (19): type, type, type, type, type, type, properties, type (+11 more)

### Community 44 - "token-bucket.tsx"
Cohesion: 0.16
Nodes (16): cell(), COPY, CUSTOMERS, KEYWORDS, ORDERS, SourceTable(), SqlJoinsVisual(), planRetries() (+8 more)

### Community 45 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 46 - "plan-units.test.cjs"
Cohesion: 0.12
Nodes (11): parseArgs(), assert, { execFileSync, spawnSync }, fs, MODEL, os, path, plan() (+3 more)

### Community 47 - "bracket-stack.tsx"
Cohesion: 0.27
Nodes (11): BracketStackVisual(), update(), Copy, COPY, EXAMPLES, Player(), toneOf(), BracketStep (+3 more)

### Community 48 - "Prompt parts"
Cohesion: 0.08
Nodes (24): BUDGET_RULE, CANDIDATE, CONDITIONAL, CONFIDENCE, CONTROL_EXISTS, DATA_RULE, DIFF_SEVERITY, FINDING (+16 more)

### Community 49 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom@^31.3.0, @tailwindcss/turbopack@4.3.3, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.15, @types/react@^19, @types/react-dom@^19, vitest@^5.1.2 (+6 more)

### Community 50 - "safe-git.test.cjs"
Cohesion: 0.16
Nodes (14): assert, assertAllStop(), { execFileSync, spawnSync }, filesWithCanary(), fs, git(), hostileConfig(), movedWorktree() (+6 more)

### Community 51 - "merge-units.test.cjs"
Cohesion: 0.14
Nodes (12): parseArgs(), assert, FILES, fs, os, path, planOf(), resultsOf() (+4 more)

### Community 52 - "final-report.cjs"
Cohesion: 0.17
Nodes (24): linkReport(), build(), coverageText(), fs, lenses(), lensText(), main(), mergeRuns() (+16 more)

### Community 53 - "validate-findings.cjs"
Cohesion: 0.13
Nodes (29): collect(), collectDataLimitErrors(), collectFindingSemanticErrors(), collectSchemaErrors(), collectSourceLocationErrors(), collectUnchecked(), countLinesWithinLimit(), createErrorList() (+21 more)

### Community 54 - "Cloud and Deployment Hunting"
Cohesion: 0.15
Nodes (13): Cloud and Deployment Hunting, Configuration and secret lifecycle attack classes (subagent_type: `general`), Container and orchestration attack classes (subagent_type: `general`), Core discipline (include in every agent prompt for this domain), Ingress, network, and control-plane attack classes (subagent_type: `general`), Managed storage, events, and edge attack classes (subagent_type: `general`), More attack classes (subagent_type: `general`), Name and route ownership attack classes (subagent_type: `general`) (+5 more)

### Community 55 - "archiveUrl"
Cohesion: 0.29
Nodes (13): archiveSizes(), archiveUrl(), assertSafe(), getJson(), getText(), goEscape(), latest(), mavenPath() (+5 more)

### Community 56 - "HTTP-Protocol and Authentication Hunting"
Cohesion: 0.15
Nodes (13): API-key and mTLS attack classes (subagent_type: `general`), Authentication-coverage attack classes (subagent_type: `general`), Browser-session attack classes (subagent_type: `general`), Core discipline (include in every agent prompt for this domain), Federated-identity attack classes (subagent_type: `general`), HTTP framing and cache attack classes (subagent_type: `general`), HTTP-Protocol and Authentication Hunting, MFA, passkey, and account-transition attack classes (subagent_type: `general`) (+5 more)

### Community 57 - "[lang]/page.tsx"
Cohesion: 0.22
Nodes (13): generateMetadata(), ErrorPage(), NotFound(), ensureStatic, NotFoundMessage(), primaryButton, DEFAULT_LANG, isLang() (+5 more)

### Community 58 - "Desktop, Mobile, and Local IPC Hunting"
Cohesion: 0.18
Nodes (11): Application-state and device-lifecycle attack classes (subagent_type: `general`), Core discipline (include in every agent prompt for this domain), Deep-link, callback, and navigation attack classes (subagent_type: `general`), Desktop, Mobile, and Local IPC Hunting, Local IPC and exported-component attack classes (subagent_type: `general`), More attack classes (subagent_type: `general`), Privileged-helper and local-file attack classes (subagent_type: `general`), Universal moves (apply across the above) (+3 more)

### Community 59 - "Diff review mode"
Cohesion: 0.14
Nodes (14): hostMethod(), Companion classes and framework defaults, Diff budget, Diff review mode, Gate policy, Inside an existing reviewer, Known findings, Limits (+6 more)

### Community 60 - "cleanText"
Cohesion: 0.13
Nodes (28): applyVerdicts(), checkLocation(), cleanText(), countLines(), decide(), dedupe(), evaluate(), extractReview() (+20 more)

### Community 61 - "review-schema.json"
Cohesion: 0.17
Nodes (11): additionalProperties, type, properties, notes, threat_model_updates, required, $schema, items (+3 more)

### Community 62 - "framework-defaults.cjs"
Cohesion: 0.21
Nodes (9): cache, configFiles(), filePattern(), FRAMEWORK_LIMITS, frameworkParts(), frameworkSection(), fs, path (+1 more)

### Community 63 - "Vulnerability Hunting"
Cohesion: 0.17
Nodes (11): Core hunting method — include in every hunter prompt, Core validation rules — include in every hunter prompt, Coverage-critic waves, Local validation boundaries, Parent consolidation and ledger update, Phase 2: Run coverage-led hunting waves, Promotion procedure, Prompt layout (+3 more)

### Community 64 - "package.json"
Cohesion: 0.17
Nodes (11): tailwindcss@4.3.3, typescript@^5, @vitejs/plugin-react@^6.4.0, engines, node, name, private, version (+3 more)

### Community 65 - "react"
Cohesion: 0.13
Nodes (22): react, Canvas(), Direction, Flow, FlowDiagram(), FlowNode, FlowStep, layout() (+14 more)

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

### Community 72 - "safe-open.cjs"
Cohesion: 0.26
Nodes (16): createOpener(), closeAndThrow(), followLink(), openNoFollow(), openWithIdentityCheck(), openWithoutFollowing(), regularFileRefusal(), defaultOpener (+8 more)

### Community 73 - "dependencies"
Cohesion: 0.18
Nodes (11): dependencies, lucide-react@^1.96.0, mongodb@^8.0.0, next@16.5.3, react@19.3.1, react-dom@19.3.1, server-only@^0.0.1, shiki@^4.8.2 (+3 more)

### Community 74 - "release-rollback.tsx"
Cohesion: 0.16
Nodes (14): Tone, TONES, Copy, COPY, Frame, FRAMES, Player(), Release (+6 more)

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
Nodes (9): scripts, build, db:seed, dev, lint, start, test, test:e2e (+1 more)

### Community 83 - "Conceptly"
Cohesion: 0.22
Nodes (8): Add a question, API, Checks, Conceptly, Connect MongoDB, Logo, Run it, Where things live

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

### Community 93 - "validate"
Cohesion: 0.30
Nodes (12): canonicalKey(), append(), encode(), codePointLength(), check(), deepEqual(), findDiscriminator(), hasOwn() (+4 more)

### Community 94 - "comment"
Cohesion: 0.33
Nodes (6): if, needs, permissions, runs-on, comment, pull-requests

### Community 95 - "review"
Cohesion: 0.33
Nodes (6): review, gate, if, outputs, runs-on, timeout-minutes

### Community 96 - "i18n/index.ts"
Cohesion: 0.30
Nodes (6): CopyButton(), bn, Dictionary, en, Widen, DICTIONARIES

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
Cohesion: 0.33
Nodes (3): @playwright/test@^1.66.1, @playwright/test, PAGES

### Community 115 - "base62-encoder.tsx"
Cohesion: 0.29
Nodes (9): Base62EncoderVisual(), COPY, Id, IDS, Player(), BASE62_ALPHABET, Base62Step, toBase62() (+1 more)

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

### Community 124 - "class-explosion.tsx"
Cohesion: 0.24
Nodes (8): ClassExplosionVisual(), ClassList(), combinations(), Copy, COPY, Feature, FEATURES, METHODS

### Community 125 - "Core principles"
Cohesion: 0.25
Nodes (8): Core principles, Follow the repository's threat model, Recommend the smallest effective source fix, Require a boundary and result, Respect source visibility, Separate priority from certainty, Use bounded local evidence, Use the organisation context file

### Community 126 - "fetchSources"
Cohesion: 0.40
Nodes (5): childOf(), fetchSources(), isLink(), removeSpecialFiles(), sourceDirName()

### Community 128 - "enforceJsonTextLimits"
Cohesion: 0.83
Nodes (4): enforceJsonTextLimits(), checkObjectKey(), markArrayItem(), JsonStructureError

## Ambiguous Edges - Review These
- `graphify Knowledge Graph Rules` → `Gratify`  [AMBIGUOUS]
  CLAUDE.md · relation: conceptually_related_to

## Knowledge Gaps
- **21 isolated node(s):** `GIT_ATTR_NOSYSTEM`, `GIT_CONFIG_GLOBAL`, `GIT_CONFIG_NOSYSTEM`, `Category: API Design, Optimization, DevOps, Testing, Deployment & Monitoring`, `Cloudflare Security Audit Skill` (+16 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1034 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withParts()` connect `attack-classes.cjs` to `plan-units.cjs`, `gate.cjs`, `build-packet.cjs`, `gate.test.cjs`, `writeDepParsers`, `Prompt parts`, `Diff review mode`, `cleanText`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `build()` (e.g. with `build-packet.cjs` and `byteOrder()`) actually correct?**
  _`build()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `GIT_ATTR_NOSYSTEM`, `GIT_CONFIG_GLOBAL`, `GIT_CONFIG_NOSYSTEM` to the rest of the system?**
  _21 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `CLAUDE.md — Conceptly` be split into smaller, more focused modules?**
  _Cohesion score 0.05870020964360587 - nodes in this community are weakly interconnected._
- **Why does `Prompt parts` connect `Prompt parts` to `attack-classes.cjs`, `SKILL.md`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `build()` (e.g. with `plan-units.cjs` and `byteOrder()`) actually correct?**
  _`build()` has 2 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `graphify Knowledge Graph Rules` and `Gratify`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._