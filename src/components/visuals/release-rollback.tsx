"use client";

import { useState } from "react";
import type { Lang } from "@/domain/localized";
import { fill } from "@/lib/format";
import { Choices } from "./choices";
import { Explanation, type Tone } from "./explanation";
import { StepControls } from "./step-controls";
import type { VisualProps } from "./types";
import { useStepper } from "./use-stepper";

const RELEASES = ["good", "bad"] as const;
type Release = (typeof RELEASES)[number];
type SlotState = "live" | "idle" | "checking" | "failing" | "off";

interface Frame {
  /** Share of traffic that reaches the new version. */
  newTraffic: number;
  oldState: SlotState;
  newState: SlotState;
  errorRate: number;
  tone: Tone;
}

const START: Frame[] = [
  { newTraffic: 0, oldState: "live", newState: "off", errorRate: 0.1, tone: "normal" },
  { newTraffic: 0, oldState: "live", newState: "checking", errorRate: 0.1, tone: "normal" },
];

const FRAMES: Record<Release, Frame[]> = {
  good: [
    ...START,
    { newTraffic: 100, oldState: "idle", newState: "live", errorRate: 0.1, tone: "normal" },
    { newTraffic: 100, oldState: "off", newState: "live", errorRate: 0.1, tone: "success" },
  ],
  bad: [
    ...START,
    { newTraffic: 100, oldState: "idle", newState: "failing", errorRate: 7.8, tone: "error" },
    { newTraffic: 0, oldState: "live", newState: "idle", errorRate: 0.1, tone: "success" },
  ],
};

interface Copy {
  legend: string;
  releases: Record<Release, string>;
  traffic: string;
  version: string;
  errors: string;
  states: Record<SlotState, string>;
  text: Record<Release, string[]>;
}

const COPY: Record<Lang, Copy> = {
  en: {
    legend: "The new version",
    releases: { good: "Works", bad: "Has a bug" },
    traffic: "{share}% of traffic",
    version: "Version {n}",
    errors: "Failed requests: {rate}%",
    states: { live: "Serving users", idle: "Running, no traffic", checking: "Health check", failing: "Serving errors", off: "Not running" },
    text: {
      good: [
        "Version 41 serves everyone. A new image, version 42, has passed the pipeline.",
        "Version 42 starts next to it and receives no users yet. The deploy script calls /api/health until it answers 200.",
        "The proxy now sends all traffic to version 42. Version 41 keeps running, ready to take over.",
        "The error rate stayed flat for ten minutes, so version 41 is stopped. Its image stays in the registry.",
      ],
      bad: [
        "Version 41 serves everyone. A new image, version 42, has passed the pipeline.",
        "Version 42 starts and passes its health check. The bug only appears with real traffic, so nothing looks wrong yet.",
        "Traffic moves to version 42 and failed requests jump to 7.8%. The alert fires within a minute.",
        "The proxy points back to version 41, which never stopped. Users recover in seconds and the team can debug version 42 calmly.",
      ],
    },
  },
  bn: {
    legend: "নতুন version",
    releases: { good: "ঠিক আছে", bad: "bug আছে" },
    traffic: "{share}% traffic",
    version: "Version {n}",
    errors: "ব্যর্থ request: {rate}%",
    states: { live: "user-দের সেবা দিচ্ছে", idle: "চালু, traffic নেই", checking: "Health check চলছে", failing: "error দিচ্ছে", off: "চালু নেই" },
    text: {
      good: [
        "সবাই version 41 ব্যবহার করছে। version 42-এর নতুন image pipeline পার হয়েছে।",
        "version 42 পাশেই চালু হয়, তবে এখনো কোনো user পায় না। 200 উত্তর না আসা পর্যন্ত deploy script বারবার /api/health call করে।",
        "proxy এখন সব traffic version 42-তে পাঠায়। version 41 তখনো চালু, দরকার হলে সঙ্গে সঙ্গে ফিরতে পারবে।",
        "দশ মিনিটে error বাড়েনি, তাই version 41 বন্ধ করা হয়। তার image registry-তে থেকে যায়।",
      ],
      bad: [
        "সবাই version 41 ব্যবহার করছে। version 42-এর নতুন image pipeline পার হয়েছে।",
        "version 42 চালু হয়ে health check-ও পার হয়। bug-টি শুধু আসল traffic-এ ধরা পড়ে, তাই এখনো সব ঠিক মনে হচ্ছে।",
        "traffic version 42-তে যেতেই ব্যর্থ request বেড়ে 7.8% হয়। এক মিনিটের মধ্যে alert আসে।",
        "proxy আবার version 41-এ ফিরে যায়, যা কখনো বন্ধই হয়নি। user-রা কয়েক সেকেন্ডে আগের অবস্থায় ফেরেন, আর team শান্তভাবে version 42-এর bug খুঁজতে পারে।",
      ],
    },
  },
};

const SLOT_STYLES: Record<SlotState, string> = {
  live: "border-accent bg-accent-soft",
  idle: "border-line-strong",
  checking: "border-brand-text bg-brand-soft",
  failing: "border-danger bg-danger-soft",
  off: "border-dashed border-line-strong text-muted",
};

function Slot(props: { name: string; state: SlotState; stateText: string; traffic: string }) {
  return (
    <div className={`rounded-lg border-2 p-4 transition-colors duration-300 ${SLOT_STYLES[props.state]}`}>
      <p className="font-semibold">{props.name}</p>
      <p className="text-sm">{props.stateText}</p>
      <p className="mt-2 font-label text-sm tabular-nums">{props.traffic}</p>
    </div>
  );
}

function Player({ release, lang, t }: VisualProps & { release: Release }) {
  const copy = COPY[lang];
  const frames = FRAMES[release];
  const stepper = useStepper(frames.length, 3200);
  const frame = frames[stepper.index];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Slot
          name={fill(copy.version, { n: 41 })}
          state={frame.oldState}
          stateText={copy.states[frame.oldState]}
          traffic={fill(copy.traffic, { share: 100 - frame.newTraffic })}
        />
        <Slot
          name={fill(copy.version, { n: 42 })}
          state={frame.newState}
          stateText={copy.states[frame.newState]}
          traffic={fill(copy.traffic, { share: frame.newTraffic })}
        />
      </div>
      <div>
        <p className={`text-sm font-medium ${frame.errorRate > 1 ? "text-danger" : "text-muted"}`}>
          {fill(copy.errors, { rate: frame.errorRate })}
        </p>
        <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-soft">
          <div
            className={`h-full origin-left rounded-full transition-transform duration-500 ${frame.errorRate > 1 ? "bg-danger" : "bg-accent"}`}
            style={{ transform: `scaleX(${Math.max(0.01, frame.errorRate / 10)})` }}
          />
        </div>
      </div>
      <Explanation tone={frame.tone} lines="[--lines:4] sm:[--lines:2]">
        {copy.text[release][stepper.index]}
      </Explanation>
      <StepControls stepper={stepper} lang={lang} t={t} />
    </div>
  );
}

export function ReleaseRollbackVisual({ lang, t }: VisualProps) {
  const copy = COPY[lang];
  const [release, setRelease] = useState<Release>("bad");
  return (
    <div className="space-y-5">
      <Choices
        legend={copy.legend}
        options={RELEASES.map((value) => ({ value, label: copy.releases[value] }))}
        value={release}
        onChange={setRelease}
      />
      <Player key={release} release={release} lang={lang} t={t} />
    </div>
  );
}
