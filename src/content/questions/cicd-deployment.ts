import type { QuestionInput } from "@/domain/question";

export const cicdDeployment: QuestionInput = {
  slug: "cicd-and-production-deployment",
  order: 10,
  category: "api-devops",
  kind: "concept",
  difficulty: "mid",
  readingMinutes: 11,
  title: { en: "CI/CD and production deployment", bn: "CI/CD ও Production Deployment" },
  prompt: {
    en: "How would you build a CI/CD pipeline for a Next.js application using GitHub Actions and Docker? Explain the complete workflow, including automated testing, building, deployment, rollback strategies, application monitoring, and production error handling.",
    bn: "GitHub Actions আর Docker ব্যবহার করে একটি Next.js application-এর CI/CD pipeline কীভাবে বানাবেন? automated testing, build, deployment, rollback, monitoring আর production-এর error সামলানো, পুরো প্রক্রিয়াটি ব্যাখ্যা করুন।",
  },
  shortAnswer: {
    en: "Every pull request runs lint, type checks, tests and a build. After merging, the pipeline builds **one** Docker image tagged with the commit, pushes it to a registry and deploys that same image to staging and then to production. The new version gets traffic only after a health check. Monitoring watches the error rate, and rolling back means pointing traffic at the previous image, not building again.",
    bn: "প্রতিটি pull request-এ lint, type check, test আর build চলে। merge হলে pipeline commit-এর নামে **একটি** Docker image বানায়, registry-তে রাখে, আর সেই একই image প্রথমে staging-এ, পরে production-এ deploy করে। health check পাস করলেই নতুন version traffic পায়। monitoring error rate দেখে, আর rollback মানে আগের image-এ traffic ফিরিয়ে দেওয়া, নতুন করে build করা নয়।",
  },
  sections: [
    {
      id: "basics",
      title: { en: "CI and CD in plain words", bn: "সহজ ভাষায় CI আর CD" },
      blocks: [
        {
          type: "text",
          text: {
            en: "**Continuous integration** means every change is merged often and checked by a machine. **Continuous delivery** means every checked change is ready to be released. If the release also happens without a person pressing a button, it is called continuous deployment.",
            bn: "**Continuous integration** মানে ছোট ছোট পরিবর্তন ঘন ঘন merge করা, আর প্রতিটি যন্ত্র দিয়ে যাচাই করা। **Continuous delivery** মানে যাচাই হওয়া প্রতিটি পরিবর্তন release-এর জন্য প্রস্তুত থাকা। কেউ বোতাম না চাপলেও যদি release হয়ে যায়, তার নাম continuous deployment।",
          },
        },
        {
          type: "analogy",
          scene: "assembly-line",
          title: { en: "A car factory", bn: "একটি গাড়ির কারখানা" },
          text: {
            en: "A car moves from station to station. An inspector checks it before it leaves. If a problem is found on the road, the factory knows exactly which batch to call back.",
            bn: "একটি গাড়ি এক ধাপ থেকে আরেক ধাপে এগোয়। বের হওয়ার আগে একজন পরিদর্শক দেখে নেন। রাস্তায় সমস্যা ধরা পড়লে কারখানা ঠিক জানে কোন ব্যাচ ফেরত আনতে হবে।",
          },
          pairs: [
            {
              real: { en: "The moving belt", bn: "চলন্ত বেল্ট" },
              concept: { en: "The pipeline", bn: "Pipeline" },
              why: {
                en: "Every car takes the same route. Nobody carries one around by hand, so no step is forgotten.",
                bn: "প্রতিটি গাড়ি একই পথে যায়। কেউ হাতে করে সরায় না, তাই কোনো ধাপ বাদ পড়ে না।",
              },
            },
            {
              real: { en: "The inspector", bn: "পরিদর্শক" },
              concept: { en: "Automated tests", bn: "Automated test" },
              why: {
                en: "A fault found here is cheap. The same fault found by a customer is expensive.",
                bn: "এখানে ত্রুটি ধরা পড়লে খরচ কম। গ্রাহকের হাতে ধরা পড়লে খরচ অনেক বেশি।",
              },
            },
            {
              real: { en: "Calling back a batch", bn: "ব্যাচ ফেরত আনা" },
              concept: { en: "Rollback", bn: "Rollback" },
              why: {
                en: "It only works because each batch has a number. For us, that number is the commit on the image tag.",
                bn: "প্রতিটি ব্যাচের নম্বর আছে বলেই এটি সম্ভব। আমাদের বেলায় সেই নম্বর হলো image tag-এর commit।",
              },
            },
          ],
          limit: {
            en: "Calling back cars takes weeks. A software rollback should take less than a minute.",
            bn: "গাড়ি ফেরত আনতে কয়েক সপ্তাহ লাগে। software rollback এক মিনিটের কম সময়ে হওয়া উচিত।",
          },
        },
      ],
    },
    {
      id: "pipeline",
      title: { en: "The pipeline, step by step", bn: "Pipeline, ধাপে ধাপে" },
      blocks: [
        {
          type: "flow",
          title: { en: "Follow a change to production", bn: "একটি পরিবর্তন কীভাবে production-এ পৌঁছায়" },
          nodes: [
            {
              id: "developer",
              label: { en: "Developer", bn: "Developer" },
              detail: { en: "Opens a pull request and merges it after review.", bn: "pull request খোলেন এবং review-এর পর merge করেন।" },
              col: 0,
              row: 0,
            },
            {
              id: "checks",
              label: { en: "Checks", bn: "Checks" },
              detail: {
                en: "Lint, type check, unit tests and browser tests on a clean machine.",
                bn: "পরিষ্কার একটি machine-এ lint, type check, unit test আর browser test।",
              },
              col: 1,
              row: 0,
            },
            {
              id: "build",
              label: { en: "Docker build", bn: "Docker build" },
              detail: {
                en: "Packs the app and its exact Node.js version into one image.",
                bn: "app আর তার নির্দিষ্ট Node.js version একটি image-এ ভরে।",
              },
              col: 2,
              row: 0,
            },
            {
              id: "registry",
              label: { en: "Image registry", bn: "Image registry" },
              detail: {
                en: "Keeps every released image, so an old version is always available.",
                bn: "প্রতিটি release-এর image রাখে, তাই পুরোনো version সবসময় হাতের কাছে থাকে।",
              },
              col: 3,
              row: 0,
            },
            {
              id: "staging",
              label: { en: "Staging", bn: "Staging" },
              detail: {
                en: "A copy of production with test data. Smoke tests run here.",
                bn: "test data-সহ production-এর মতো একটি পরিবেশ। এখানে smoke test চলে।",
              },
              col: 3,
              row: 1,
            },
            {
              id: "production",
              label: { en: "Production", bn: "Production" },
              detail: {
                en: "Serves real users. The previous version stays ready during a release.",
                bn: "আসল user-দের সেবা দেয়। release-এর সময় আগের version-ও প্রস্তুত থাকে।",
              },
              col: 2,
              row: 1,
            },
            {
              id: "monitoring",
              label: { en: "Monitoring", bn: "Monitoring" },
              detail: {
                en: "Collects errors, response times and logs, and sends alerts.",
                bn: "error, response time আর log সংগ্রহ করে এবং alert পাঠায়।",
              },
              col: 1,
              row: 1,
            },
          ],
          edges: [
            { from: "developer", to: "checks" },
            { from: "checks", to: "build" },
            { from: "build", to: "registry" },
            { from: "registry", to: "staging" },
            { from: "staging", to: "production" },
            { from: "production", to: "monitoring" },
            { from: "monitoring", to: "developer" },
          ],
          scenarios: [
            {
              id: "release",
              label: { en: "A healthy release", bn: "সফল release" },
              steps: [
                {
                  title: { en: "Open a pull request", bn: "Pull request খোলা" },
                  text: {
                    en: "The checks start within seconds. Merging stays blocked until all of them pass.",
                    bn: "কয়েক সেকেন্ডের মধ্যে check শুরু হয়। সব পাস না করা পর্যন্ত merge বন্ধ থাকে।",
                  },
                  nodes: ["developer", "checks"],
                  hops: [{ from: "developer", to: "checks" }],
                },
                {
                  title: { en: "Merge and build one image", bn: "Merge ও একটি image build" },
                  text: {
                    en: "The image is tagged with the commit, so we always know which code is inside.",
                    bn: "image-এর tag হয় commit-এর নামে, তাই ভেতরে কোন code আছে সবসময় জানা যায়।",
                  },
                  nodes: ["checks", "build", "registry"],
                  hops: [{ from: "checks", to: "build" }, { from: "build", to: "registry" }],
                  payload: "ghcr.io/acme/shop:3f9c2ab",
                },
                {
                  title: { en: "Try it on staging", bn: "Staging-এ পরীক্ষা" },
                  text: {
                    en: "A short smoke test opens the most important pages: home, login and checkout.",
                    bn: "ছোট একটি smoke test সবচেয়ে জরুরি পাতাগুলো খোলে: home, login আর checkout।",
                  },
                  nodes: ["registry", "staging"],
                  hops: [{ from: "registry", to: "staging" }],
                },
                {
                  title: { en: "Release the same image", bn: "একই image release" },
                  text: {
                    en: "Production gets exactly what was tested. Building again could produce something different.",
                    bn: "যা পরীক্ষা হয়েছে, production ঠিক তা-ই পায়। আবার build করলে ফল আলাদা হতে পারত।",
                  },
                  nodes: ["staging", "production"],
                  hops: [{ from: "staging", to: "production" }],
                },
                {
                  title: { en: "Watch it", bn: "নজরে রাখা" },
                  text: {
                    en: "The error rate stays flat for ten minutes, so the release is complete.",
                    bn: "দশ মিনিট error rate বাড়েনি, তাই release সম্পূর্ণ।",
                  },
                  nodes: ["production", "monitoring"],
                  hops: [{ from: "production", to: "monitoring" }],
                  tone: "success",
                },
              ],
            },
            {
              id: "failed-test",
              label: { en: "A test fails", bn: "একটি test ব্যর্থ" },
              steps: [
                {
                  title: { en: "The change reaches the checks", bn: "পরিবর্তনটি check-এ যায়" },
                  text: {
                    en: "A small edit broke the discount calculation. Nobody noticed during review.",
                    bn: "ছোট একটি পরিবর্তনে discount-এর হিসাব ভেঙে গেছে। review-তে কারও চোখে পড়েনি।",
                  },
                  nodes: ["developer", "checks"],
                  hops: [{ from: "developer", to: "checks" }],
                },
                {
                  title: { en: "The pipeline stops", bn: "Pipeline থেমে যায়" },
                  text: {
                    en: "One unit test fails, so no image is built and production is never touched.",
                    bn: "একটি unit test ব্যর্থ, তাই কোনো image তৈরি হয় না, production-ও নিরাপদ থাকে।",
                  },
                  nodes: ["checks"],
                  payload: "FAIL discount.test.ts: expected 900, received 1000",
                  tone: "error",
                },
                {
                  title: { en: "The developer gets the report", bn: "Developer খবর পান" },
                  text: {
                    en: "They fix it and push again. The whole loop takes a few minutes.",
                    bn: "তিনি ঠিক করে আবার push করেন। পুরো চক্রে কয়েক মিনিট লাগে।",
                  },
                  nodes: ["checks", "developer"],
                  hops: [{ from: "checks", to: "developer" }],
                },
              ],
            },
            {
              id: "bad-release",
              label: { en: "A bug reaches production", bn: "Production-এ bug" },
              steps: [
                {
                  title: { en: "The error rate jumps", bn: "Error rate হঠাৎ বাড়ে" },
                  text: {
                    en: "The bug only appears with real data, so tests and staging did not catch it.",
                    bn: "bug-টি শুধু আসল data-তে দেখা দেয়, তাই test বা staging-এ ধরা পড়েনি।",
                  },
                  nodes: ["production", "monitoring"],
                  hops: [{ from: "production", to: "monitoring" }],
                  tone: "error",
                },
                {
                  title: { en: "Someone is alerted", bn: "একজনকে জানানো হয়" },
                  text: {
                    en: "The alert names the release and links to the error. The first goal is to help users, not to find the cause.",
                    bn: "alert-এ release-এর নাম আর error-এর link থাকে। প্রথম কাজ user-দের সমস্যা দূর করা, কারণ খোঁজা পরে।",
                  },
                  nodes: ["monitoring", "developer"],
                  hops: [{ from: "monitoring", to: "developer" }],
                },
                {
                  title: { en: "Roll back to the previous image", bn: "আগের image-এ ফেরা" },
                  text: {
                    en: "The image is already in the registry, so there is nothing to build.",
                    bn: "image আগে থেকেই registry-তে আছে, তাই নতুন করে build করতে হয় না।",
                  },
                  nodes: ["registry", "production"],
                  hops: [{ from: "registry", to: "staging" }, { from: "staging", to: "production" }],
                  payload: "deploy ghcr.io/acme/shop:81be07d",
                  tone: "success",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "files",
      title: { en: "The two files behind it", bn: "এর পেছনের দুটি file" },
      blocks: [
        {
          type: "text",
          text: {
            en: "The Dockerfile uses separate stages. Tools needed for building stay in the first stages, and the final image contains only what is needed to run. Set `output: \"standalone\"` in `next.config` so that Next.js collects those files.",
            bn: "Dockerfile-এ কয়েকটি আলাদা stage আছে। build-এর যন্ত্রপাতি প্রথম দিকের stage-এ থেকে যায়, শেষ image-এ থাকে শুধু চালানোর জিনিস। `next.config`-এ `output: \"standalone\"` দিন, তাহলে Next.js প্রয়োজনীয় file-গুলো এক জায়গায় জড়ো করবে।",
          },
        },
        {
          type: "code",
          language: "docker",
          title: { en: "Dockerfile", bn: "Dockerfile" },
          code: `FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-alpine AS run
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
`,
        },
        {
          type: "code",
          language: "yaml",
          title: { en: ".github/workflows/deploy.yml", bn: ".github/workflows/deploy.yml" },
          code: `name: Build and deploy

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test
      - run: npm run build

  image:
    needs: checks
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v7
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v7
        with:
          push: true
          tags: ghcr.io/acme/shop:\${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  staging:
    needs: image
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - uses: actions/checkout@v7
      - run: ./scripts/deploy.sh ghcr.io/acme/shop:\${{ github.sha }}
      - run: ./scripts/smoke-test.sh

  production:
    needs: staging
    runs-on: ubuntu-latest
    environment: production   # can require a person to approve
    concurrency: production   # one release at a time
    steps:
      - uses: actions/checkout@v7
      - run: ./scripts/deploy.sh ghcr.io/acme/shop:\${{ github.sha }}
`,
        },
        {
          type: "list",
          items: [
            {
              en: "**Secrets** live in GitHub environments or a secret manager. They are never committed and never copied into the image.",
              bn: "**Secret** থাকে GitHub environment বা secret manager-এ। কখনো commit করা হয় না, image-এও ঢোকে না।",
            },
            {
              en: "**`NEXT_PUBLIC_` variables** are fixed at build time. Do not use them for values that differ between staging and production, or one image cannot serve both.",
              bn: "**`NEXT_PUBLIC_` variable** build-এর সময়ই স্থির হয়ে যায়। staging আর production-এ আলাদা, এমন মানের জন্য এটি ব্যবহার করবেন না, তাহলে এক image দুই জায়গায় চলবে না।",
            },
            {
              en: "**Third-party actions** run with access to your code. For stricter safety, pin them to a full commit SHA rather than a version tag.",
              bn: "**অন্যদের বানানো action** আপনার code দেখতে পায়। বেশি নিরাপত্তা চাইলে version tag-এর বদলে পুরো commit SHA দিয়ে নির্দিষ্ট করুন।",
            },
          ],
        },
      ],
    },
    {
      id: "rollback",
      title: { en: "Deploying and rolling back", bn: "Deploy ও rollback" },
      blocks: [
        {
          type: "visual",
          id: "release-rollback",
          caption: {
            en: "This is a blue-green release. The old version keeps running until the new one has proved itself.",
            bn: "এর নাম blue-green release। নতুন version নিজেকে প্রমাণ না করা পর্যন্ত পুরোনোটি চালু থাকে।",
          },
        },
        {
          type: "table",
          caption: { en: "Release strategies", bn: "Release-এর কৌশল" },
          headers: [
            { en: "Strategy", bn: "কৌশল" },
            { en: "How it works", bn: "যেভাবে কাজ করে" },
            { en: "Rollback", bn: "Rollback" },
          ],
          rows: [
            [
              { en: "Rolling", bn: "Rolling" },
              { en: "Replace servers a few at a time", bn: "একবারে কয়েকটি করে server বদলানো" },
              { en: "Slower, because servers must be replaced again", bn: "ধীর, কারণ server আবার বদলাতে হয়" },
            ],
            [
              { en: "Blue-green", bn: "Blue-green" },
              { en: "Run two full copies and switch traffic", bn: "দুটি পূর্ণ কপি চালিয়ে traffic বদলানো" },
              { en: "Almost instant, but needs double capacity for a while", bn: "প্রায় সঙ্গে সঙ্গে, তবে কিছুক্ষণ দ্বিগুণ server লাগে" },
            ],
            [
              { en: "Canary", bn: "Canary" },
              { en: "Send 5% of users first, then more", bn: "প্রথমে ৫% user, তারপর আরও" },
              { en: "Fast, and few users see the bug", bn: "দ্রুত, আর অল্প user-ই bug দেখেন" },
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: { en: "The database does not roll back with the code", bn: "Code ফিরলেও database ফেরে না" },
          text: {
            en: "If version 42 deletes a column, version 41 will crash when you return to it. Split the change: first add the new column and support both, and remove the old one in a later release. This is called expand and contract.",
            bn: "version 42 একটি column মুছে দিলে version 41-এ ফেরার পর সেটি ভেঙে পড়বে। তাই কাজটি ভাগ করুন: আগে নতুন column যোগ করে দুটিই চালু রাখুন, পুরোনোটি মুছুন পরের কোনো release-এ। এর নাম expand and contract।",
          },
        },
      ],
    },
    {
      id: "monitoring",
      title: { en: "Monitoring and production errors", bn: "Monitoring ও production-এর error" },
      blocks: [
        {
          type: "text",
          text: {
            en: "Watch what users feel: how many requests fail, how slow the slowest 5% are, and how much traffic arrives. Alert on these. CPU usage helps you find a cause, but it is a poor alarm.",
            bn: "user যা টের পান, সেগুলো দেখুন: কত request ব্যর্থ হচ্ছে, সবচেয়ে ধীর ৫% কত ধীর, আর কত traffic আসছে। alert দিন এগুলোর ওপর। CPU-র ব্যবহার কারণ খুঁজতে কাজে লাগে, কিন্তু সতর্কবার্তা হিসেবে ভালো নয়।",
          },
        },
        {
          type: "list",
          items: [
            {
              en: "**Health endpoint:** `/api/health` answers 200 only when the app can really serve requests. The deploy script depends on it.",
              bn: "**Health endpoint:** app সত্যিই request সামলাতে পারলে তবেই `/api/health` 200 দেয়। deploy script এর ওপর নির্ভর করে।",
            },
            {
              en: "**Error boundaries:** in Next.js, `error.tsx` shows a friendly page with a retry button. Users should never see a stack trace.",
              bn: "**Error boundary:** Next.js-এ `error.tsx` retry বোতামসহ একটি সহজ পাতা দেখায়। user-কে কখনো stack trace দেখানো উচিত নয়।",
            },
            {
              en: "**Error tracking:** a tool such as Sentry groups errors and shows which release introduced each one.",
              bn: "**Error tracking:** Sentry-র মতো tool একই ধরনের error একসঙ্গে দেখায় এবং কোন release থেকে শুরু, তা জানায়।",
            },
            {
              en: "**Structured logs:** write JSON with a request ID so that you can follow one request. Remove tokens and personal data first.",
              bn: "**Structured log:** request ID-সহ JSON লিখুন, যাতে একটি request-এর পুরো পথ দেখা যায়। তার আগে token আর ব্যক্তিগত তথ্য বাদ দিন।",
            },
          ],
        },
        {
          type: "steps",
          items: [
            {
              title: { en: "Stop the damage", bn: "ক্ষতি থামান" },
              text: {
                en: "If the problem started with a release, roll back first.",
                bn: "সমস্যা কোনো release থেকে শুরু হলে আগে rollback করুন।",
              },
            },
            {
              title: { en: "Find the cause", bn: "কারণ খুঁজুন" },
              text: {
                en: "Use the error, the logs and the difference between the two releases.",
                bn: "error, log আর দুই release-এর পার্থক্য দেখুন।",
              },
            },
            {
              title: { en: "Make sure it stays fixed", bn: "আবার যেন না হয়" },
              text: {
                en: "Add a test that fails without the fix. Write down what happened without blaming anyone.",
                bn: "এমন একটি test যোগ করুন, যা এই সমাধান ছাড়া ব্যর্থ হয়। কাউকে দোষ না দিয়ে ঘটনাটি লিখে রাখুন।",
              },
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    {
      en: "Build one image, tag it with the commit, and promote that same image.",
      bn: "একটি image বানান, commit দিয়ে tag করুন, আর সব জায়গায় সেই একই image ব্যবহার করুন।",
    },
    {
      en: "Send traffic to a new version only after its health check passes.",
      bn: "health check পাস করলেই নতুন version-এ traffic পাঠান।",
    },
    {
      en: "Rollback should be a switch. Keep database changes compatible with the previous version.",
      bn: "rollback হওয়া উচিত একটি switch-এর মতো সহজ। database-এর পরিবর্তন আগের version-এর সঙ্গে মানানসই রাখুন।",
    },
    {
      en: "In an incident, restore service first and investigate second.",
      bn: "বিপদের সময় আগে সেবা চালু করুন, তদন্ত পরে।",
    },
  ],
};
