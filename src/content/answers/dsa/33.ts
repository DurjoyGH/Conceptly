import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import type { FrameInput, Mark } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace } from "../builders";

/** A place in one stream: the entry at `index` of stream `stream`. */
interface Cursor {
  time: number;
  stream: number;
  index: number;
}

const letterOf = (stream: number) => "ABCDEFGH"[stream];
const nameOf = (cursor: Cursor) => `${letterOf(cursor.stream)}:${cursor.time}`;
const smallestFirst = (a: Cursor, b: Cursor) => a.time - b.time || a.stream - b.stream;

/** Merges the streams and records every entry that moves to the output. */
function record(streams: readonly (readonly number[])[]): FrameInput[] {
  const total = streams.flat().length;
  const heap = streams.flatMap((times, stream): Cursor[] => (times.length > 0 ? [{ time: times[0], stream, index: 0 }] : []));
  const merged: Cursor[] = [];
  const frames: FrameInput[] = [];

  const show = (title: LocalizedText, body: LocalizedText, tone?: FrameInput["tone"]) => {
    const markOf = (stream: number, index: number): Mark | undefined => {
      const isAt = (cursor?: Cursor) => cursor?.stream === stream && cursor.index === index;
      if (isAt(merged.at(-1))) return "active";
      if (merged.some(isAt)) return "muted";
      return heap.some(isAt) ? "window" : undefined;
    };
    heap.sort(smallestFirst);
    frames.push(
      frame(
        title,
        body,
        [
          {
            kind: "grid",
            label: text("Streams (time of each entry)", "Stream-গুলো (প্রতিটি entry-র সময়)"),
            rows: streams.map((times, stream) => times.map((time, index) => ({ value: String(time), mark: markOf(stream, index) }))),
            rowLabels: streams.map((_, stream) => letterOf(stream)),
          },
          array(heap.map(nameOf), {
            label: text("Min-heap, smallest first", "Min-heap, সবচেয়ে ছোটটি আগে"),
            showIndex: false,
            // Entries keep their identity, so the heap slides when one leaves or joins.
            ids: heap.map(nameOf),
            marks: { window: range(0, heap.length - 1) },
          }),
          array(merged.map(nameOf), {
            label: text("Merged stream", "মিলিয়ে পাওয়া stream"),
            showIndex: false,
            marks: { active: [merged.length - 1] },
          }),
        ],
        tone,
      ),
    );
  };

  const empty = streams.flatMap((times, stream) => (times.length === 0 ? [letterOf(stream)] : []));
  show(
    text("Load the first entries", "প্রথম entry-গুলো তুলি"),
    empty.length > 0
      ? text(
          `The first entry of each stream goes into the heap. Stream ${empty.join(", ")} is empty, so it adds nothing.`,
          `প্রতিটি stream-এর প্রথম entry heap-এ গেল। stream ${empty.join(", ")} খালি, তাই সেখান থেকে কিছু এল না।`,
        )
      : text(
          "The first entry of each stream goes into the heap. The smallest time overall must be one of these.",
          "প্রতিটি stream-এর প্রথম entry heap-এ গেল। সবচেয়ে ছোট সময়টি এগুলোর মধ্যেই আছে।",
        ),
  );
  while (heap.length > 0) {
    const smallest = heap[0];
    heap.shift();
    const rival = heap.find((cursor) => cursor.time === smallest.time);
    merged.push(smallest);
    const { stream, index } = smallest;
    const next = streams[stream][index + 1];
    if (next !== undefined) heap.push({ time: next, stream, index: index + 1 });

    const why = rival
      ? text(
          `${nameOf(smallest)} and ${nameOf(rival)} have the same time. Stream ${letterOf(stream)} comes earlier in the input, so it goes first.`,
          `${nameOf(smallest)} আর ${nameOf(rival)}-এর সময় সমান। input-এ stream ${letterOf(stream)} আগে, তাই তার entry-ই আগে যাবে।`,
        )
      : text(
          `${nameOf(smallest)} has the smallest time in the heap, so it goes to the output.`,
          `heap-এ সবচেয়ে ছোট সময় ${nameOf(smallest)}-এর, তাই এটি output-এ গেল।`,
        );
    let then = text(`The next entry of ${letterOf(stream)}, with time ${next}, takes its place.`, `তার জায়গায় এল ${letterOf(stream)}-এর পরের entry, সময় ${next}।`);
    if (next === undefined) {
      then = text(
        `Stream ${letterOf(stream)} has nothing left, so the heap gets smaller.`,
        `stream ${letterOf(stream)}-তে আর কিছু নেই, তাই heap একটু ছোট হলো।`,
      );
    }
    if (heap.length === 0) {
      then = text(`The heap is empty, so all ${total} entries are merged.`, `heap এখন খালি, মানে ${total}টি entry-ই মেলানো শেষ।`);
    }
    const isLast = heap.length === 0;
    show(
      text(`Take ${nameOf(smallest)}`, `${nameOf(smallest)} নিই`),
      isLast
        ? text(
            `${nameOf(smallest)} is the only entry left. ${then.en}`,
            `বাকি ছিল শুধু ${nameOf(smallest)}। ${then.bn}`,
          )
        : text(`${why.en} ${then.en}`, `${why.bn} ${then.bn}`),
      isLast ? "success" : undefined,
    );
  }
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Every stream is sorted, so the next entry of the result is always the first unread entry of some stream. Keep those k candidates in a min-heap, ordered by timestamp. Remove the smallest, write it to the output, and add the next entry from the same stream. Skip empty streams at the start. Each of the n entries enters and leaves a heap of at most k items, so the time is O(n log k), with O(k) extra memory besides the output.",
    "প্রতিটি stream আগে থেকেই সাজানো। তাই ফলাফলের পরের entry সবসময় কোনো না কোনো stream-এর না-পড়া প্রথম entry-টিই হবে। এই k-টি প্রার্থীকে timestamp অনুযায়ী একটি min-heap-এ রাখুন। সবচেয়ে ছোটটি বের করে output-এ লিখুন, তারপর ওই একই stream-এর পরের entry heap-এ দিন। খালি stream শুরুতেই বাদ। n-টি entry-র প্রতিটি একবার heap-এ ঢোকে আর একবার বের হয়, heap-এ একসঙ্গে থাকে বড়জোর k-টি। তাই সময় O(n log k), আর output বাদে বাড়তি memory O(k)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "Picture k servers, each writing its own log. Every log is in time order, but you want to read one timeline. You must weave the logs together without losing an entry and without breaking the order.",
            "ধরুন k-টি server, প্রতিটি নিজের log লিখছে। আলাদা করে প্রতিটি log সময়ের ক্রমেই আছে, কিন্তু আপনি পড়তে চান একটিমাত্র timeline। কোনো entry না হারিয়ে, ক্রম না ভেঙে সবগুলোকে এক জায়গায় বুনতে হবে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Two sizes matter.** k is the number of streams and n is the number of entries in all of them together. The complexity must use both.",
              "**মাপ দুটি।** k হলো stream-এর সংখ্যা, আর n হলো সব stream মিলিয়ে মোট entry। complexity বলতে হবে দুটি দিয়েই।",
            ),
            text(
              "**The streams are already sorted.** This is the gift in the question. A solution that sorts everything again throws it away.",
              "**stream-গুলো আগে থেকেই সাজানো।** প্রশ্নের সবচেয়ে বড় সুবিধা এটিই। সবকিছু নতুন করে sort করলে সুবিধাটি কাজেই লাগে না।",
            ),
            text(
              "**k can be large.** With 10,000 streams, comparing the front of every stream for each of 100,000 entries costs up to a billion checks.",
              "**k অনেক বড় হতে পারে।** stream ১০,০০০টি হলে ১,০০,০০০ entry-র প্রতিটির জন্য সব stream-এর মাথা দেখতে গেলে লাগবে প্রায় ১০০ কোটি বার দেখা।",
            ),
            text(
              "**Streams can be empty,** and they run out at different times.",
              "**stream খালিও হতে পারে,** আবার সবগুলো একই সময়ে শেষও হয় না।",
            ),
          ],
        },
        {
          type: "example",
          input: "A = [1, 4, 7], B = [2, 4, 9], C = [], D = [3, 8]",
          output: "A:1, B:2, D:3, A:4, B:4, A:7, D:8, B:9",
          text: text(
            "The numbers are timestamps. A and B both have an entry at time 4. Either order is sorted, but keeping A first makes the result predictable.",
            "সংখ্যাগুলো timestamp। সময় 4-এ A আর B দুটোরই entry আছে। যেটিই আগে দিন, ফলাফল sorted থাকে। তবে A-কে আগে রাখার নিয়ম করলে প্রতিবার একই ফল পাওয়া যায়।",
          ),
        },
      ],
    },
    {
      id: "approach",
      title: text("How to think about it", "যেভাবে ভাবতে হবে"),
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: text("The easy way: join and sort", "সহজ পথ: সব জুড়ে sort"),
              text: text(
                "Put all entries in one array and sort it. That is O(n log n) and takes two lines. Say so, then point out what it ignores: the order you already have.",
                "সব entry এক array-তে নিয়ে sort করুন। সময় O(n log n), code দুই লাইনের। ইন্টারভিউতে এটি বলুন, তারপর দেখিয়ে দিন কী অপচয় হচ্ছে: যে ক্রম হাতে আছেই, সেটি কাজে লাগছে না।",
              ),
            },
            {
              title: text("Ask who can be next", "এরপর কে আসতে পারে?"),
              text: text(
                "Inside a stream, nothing can come before its first unread entry. So the next entry of the result is one of at most k fronts. All other entries can wait.",
                "একটি stream-এর ভেতরে না-পড়া প্রথম entry-র আগে আর কেউ আসতে পারে না। তাই পরের entry হবে বড়জোর k-টি মাথার একটি। বাকি সবাই আপাতত অপেক্ষা করতে পারে।",
              ),
            },
            {
              title: text("Find the smallest front quickly", "সবচেয়ে ছোট মাথাটি দ্রুত খুঁজুন"),
              text: text(
                "Scanning k fronts each time gives O(n · k). But between two steps only one front changes. A **min-heap** is made for this: it gives the smallest item, and it takes O(log k) to remove one or add one.",
                "প্রতিবার k-টি মাথা ঘুরে দেখলে O(n · k)। অথচ এক ধাপ থেকে পরের ধাপে বদলায় মাত্র একটি মাথা। ঠিক এই কাজের জন্যই **min-heap**: সবচেয়ে ছোটটি হাতের কাছেই থাকে, আর বের করতে বা ঢোকাতে লাগে O(log k)।",
              ),
            },
            {
              title: text("Refill from the same stream", "একই stream থেকে আবার ভরুন"),
              text: text(
                "When you remove an entry, only its own stream has a new front. So each heap item must remember its stream and its position there. The heap never holds two entries of one stream.",
                "একটি entry বের করলে নতুন মাথা পায় শুধু তার নিজের stream। তাই heap-এর প্রতিটি item-এর মনে রাখতে হয় সে কোন stream-এর, আর সেখানে কত নম্বরে। heap-এ একই stream-এর দুটি entry কখনো একসঙ্গে থাকে না।",
              ),
            },
            {
              title: text("Decide what happens on a tie", "সময় সমান হলে কী হবে, ঠিক করুন"),
              text: text(
                "A heap makes no promise about equal keys. Compare by timestamp first and then by stream number. The merge is then **stable**: equal entries keep the order of the input streams.",
                "সমান key-র মধ্যে কে আগে বের হবে, heap তার কোনো নিশ্চয়তা দেয় না। তাই আগে timestamp মেলান, সমান হলে stream-এর নম্বর। তাহলে merge-টি হয় **stable**: সমান সময়ের entry-গুলো input-এর ক্রমেই থাকে।",
              ),
            },
          ],
        },
        trace(
          text("Always take the smallest front", "প্রতিবার সবচেয়ে ছোট মাথাটি নিই"),
          {
            active: text("just moved to the output", "এইমাত্র output-এ গেল"),
            window: text("waiting in the heap", "heap-এ অপেক্ষায়"),
            muted: text("already merged", "আগেই মেলানো হয়েছে"),
          },
          [
            {
              id: "example",
              label: text("The example", "উপরের উদাহরণ"),
              frames: record([[1, 4, 7], [2, 4, 9], [], [3, 8]]),
            },
            {
              id: "ties",
              label: text("Equal timestamps", "সমান timestamp"),
              frames: record([
                [5, 5],
                [5],
                [4, 5],
              ]),
            },
          ],
        ),
        {
          type: "analogy",
          title: text("Several lines, one door", "কয়েকটি লাইন, দরজা একটাই"),
          text: text(
            "People with numbered tickets stand in several lines, and each line is already in ticket order. One guard lets them through a single door from the lowest number to the highest. The guard only ever looks at the first person in each line.",
            "নম্বর লেখা টিকিট হাতে কয়েকটি লাইনে মানুষ দাঁড়িয়ে আছে। প্রতিটি লাইন নম্বর অনুযায়ী সাজানো। দরজা একটাই, আর দারোয়ানকে ছোট নম্বর থেকে বড় নম্বরে সবাইকে ঢোকাতে হবে। তিনি তাকান শুধু প্রতিটি লাইনের প্রথম মানুষটির দিকে।",
          ),
          pairs: [
            {
              real: text("The first person in a line", "লাইনের প্রথম মানুষ"),
              concept: text("The first unread entry", "না-পড়া প্রথম entry"),
              why: text("Nobody behind them can have a lower number.", "পেছনের কারও নম্বর এর চেয়ে ছোট হতে পারে না।"),
            },
            {
              real: text("The guard's short list", "দারোয়ানের হাতের ছোট তালিকা"),
              concept: text("The min-heap", "Min-heap"),
              why: text("It holds one candidate per line, never the whole crowd.", "প্রতি লাইন থেকে একজন করে থাকে, পুরো ভিড় নয়।"),
            },
            {
              real: text("The next person steps up", "পরের জন এগিয়ে আসে"),
              concept: text("Adding the stream's next entry", "ওই stream-এর পরের entry যোগ"),
              why: text("Only the line that just moved has a new first person.", "যে লাইন থেকে কেউ গেল, শুধু সেখানেই প্রথমজন বদলায়।"),
            },
          ],
          limit: text(
            "A guard would glance at all the lines. The heap avoids exactly that, and with 10,000 streams this is where the time is saved.",
            "মানুষ হলে এক নজরে সব লাইন দেখে নিত। heap ঠিক এই কাজটিই এড়ায়, আর ১০,০০০ stream হলে সময়টা বাঁচে এখানেই।",
          ),
        },
      ],
    },
    {
      id: "edge-cases",
      title: text("Edge cases to mention", "যেসব edge case বলা উচিত"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**No streams, or only empty ones:** the heap starts empty, the loop never runs, and the result is empty.",
              "**কোনো stream নেই, বা সবই খালি:** heap শুরুতেই খালি, loop চলে না, ফলাফলও খালি।",
            ),
            text(
              "**An empty stream among others:** check before reading its first entry. Reading index 0 of an empty vector in C++ is undefined behavior.",
              "**অন্যদের মাঝে একটি খালি stream:** প্রথম entry পড়ার আগে দেখে নিন সেটি আছে কি না। C++-এ খালি vector-এর index 0 পড়া undefined behavior।",
            ),
            text(
              "**Equal timestamps:** very common in logs. Without the stream number as a tie-break, two runs of different code can print the same logs in different orders.",
              "**সমান timestamp:** log-এ এটি খুবই সাধারণ ঘটনা। stream-এর নম্বর দিয়ে নিষ্পত্তি না করলে একই log এক code-এ এক ক্রমে, আরেক code-এ অন্য ক্রমে আসতে পারে।",
            ),
            text(
              "**A stream that is not really sorted:** the output will be wrong without any error. If you do not control the source, check each new timestamp against the previous one.",
              "**আসলে sorted নয় এমন stream:** কোনো error ছাড়াই output ভুল হবে। উৎসটি আপনার হাতে না থাকলে নতুন timestamp-টি আগেরটির চেয়ে ছোট কি না মিলিয়ে নিন।",
            ),
            text(
              "**Live streams:** a stream that is quiet for now is not finished. You must wait for its next entry, or agree on a time limit, before you can write anything newer.",
              "**চলমান stream:** এই মুহূর্তে চুপ থাকা মানে শেষ হয়ে যাওয়া নয়। পরের entry-র জন্য অপেক্ষা করতে হবে, নয়তো একটি সময়সীমা ঠিক করতে হবে। তার আগে এর চেয়ে নতুন কিছু লেখা নিরাপদ নয়।",
            ),
          ],
        },
      ],
    },
    {
      id: "complexity",
      title: text("Time and space complexity", "Time ও space complexity"),
      blocks: [
        {
          type: "text",
          text: text(
            "Space means extra memory. The output itself takes O(n) in every version. The table assumes that no stream is empty. If some are, add O(k) for looking at each stream once.",
            "space বলতে বাড়তি memory বোঝানো হয়েছে। output-এর নিজের O(n) সব পদ্ধতিতেই লাগে। ধরে নিচ্ছি কোনো stream খালি নয়। খালি থাকলে প্রতিটি stream একবার দেখার জন্য O(k) যোগ করুন।",
          ),
        },
        {
          type: "complexity",
          rows: [
            {
              approach: text("Min-heap of the k fronts", "প্রতি stream-এর প্রথম entry নিয়ে min-heap"),
              time: "O(n log k)",
              space: "O(k)",
              why: text(
                "n removals and n insertions, each on a heap of at most k items. Only k entries are held at a time, so the streams can be files larger than memory.",
                "n বার বের করা আর n বার ঢোকানো, প্রতিবার heap-এ থাকে বড়জোর k-টি item। একসঙ্গে হাতে রাখতে হয় মাত্র k-টি entry, তাই memory-র চেয়ে বড় file-ও এভাবে মেলানো যায়।",
              ),
              chosen: true,
            },
            {
              approach: text("Merge in pairs, round by round", "জোড়ায় জোড়ায়, ধাপে ধাপে merge"),
              time: "O(n log k)",
              space: "O(n)",
              why: text(
                "Each round halves the number of streams, so there are about log₂ k rounds, and each one copies all n entries. Just as fast, but everything must be in memory.",
                "প্রতি ধাপে stream-এর সংখ্যা অর্ধেক হয়, তাই ধাপ লাগে প্রায় log₂ k-টি, আর প্রতি ধাপে n-টি entry-ই copy হয়। গতি একই রকম, তবে সবকিছু memory-তে থাকতে হবে।",
              ),
            },
            {
              approach: text("Join everything and sort", "সব জুড়ে sort"),
              time: "O(n log n)",
              space: "O(n)",
              why: text(
                "At the limits, log₂ n is about 17 and log₂ k about 13, so the gap in time is small. The heap wins clearly when k is small or when the data does not fit in memory.",
                "প্রশ্নের সীমায় log₂ n প্রায় 17 আর log₂ k প্রায় 13, তাই সময়ের পার্থক্য সামান্য। heap স্পষ্টভাবে এগিয়ে থাকে যখন k ছোট, কিংবা data memory-তে আঁটে না।",
              ),
            },
            {
              approach: text("Merge one stream after another", "একটির পর একটি stream merge"),
              time: "O(n · k)",
              space: "O(n)",
              why: text(
                "The early entries are copied again for every later stream. With 10,000 streams of 10 entries, that is about 500 million copies.",
                "প্রথম দিকের entry-গুলো পরের প্রতিটি stream-এর জন্য আবার copy হয়। ১০টি করে entry-র ১০,০০০ stream হলে প্রায় ৫০ কোটি বার copy।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "In sorted streams only the fronts compete. Everything behind them can wait.",
      "sorted stream-এ প্রতিযোগিতা শুধু মাথাগুলোর মধ্যে। পেছনের সবাই অপেক্ষা করতে পারে।",
    ),
    text(
      "“Smallest of a changing group” is the signal for a heap.",
      "“বদলাতে থাকা একটি দল থেকে বারবার সবচেয়ে ছোটটি চাই” শুনলেই heap-এর কথা ভাবুন।",
    ),
    text(
      "The heap size is k, not n. That is where log k and the O(k) memory come from.",
      "heap-এ থাকে k-টি item, n-টি নয়। log k আর O(k) memory দুটোই আসে এখান থেকে।",
    ),
    text(
      "Break ties by stream number if equal timestamps must come out in a fixed order.",
      "সমান timestamp-এর ক্রম নির্দিষ্ট রাখতে চাইলে stream-এর নম্বর দিয়ে নিষ্পত্তি করুন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <cstddef>
#include <iostream>
#include <queue>
#include <string>
#include <vector>

struct LogEntry {
    long long timestamp;
    std::string message;
};
using Stream = std::vector<LogEntry>;

// Points at the first unread entry of one stream.
struct Cursor {
    long long timestamp;
    std::size_t stream;
    std::size_t index;
};

// priority_queue puts the "largest" item on top, so "larger" must mean "later".
struct ComesLater {
    bool operator()(const Cursor& a, const Cursor& b) const {
        if (a.timestamp != b.timestamp) return a.timestamp > b.timestamp;
        return a.stream > b.stream;  // equal times keep the order of the streams
    }
};

Stream mergeStreams(const std::vector<Stream>& streams) {
    std::priority_queue<Cursor, std::vector<Cursor>, ComesLater> fronts;
    std::size_t total = 0;
    for (std::size_t i = 0; i < streams.size(); ++i) {
        total += streams[i].size();
        if (!streams[i].empty()) fronts.push({streams[i][0].timestamp, i, 0});
    }

    Stream merged;
    merged.reserve(total);
    while (!fronts.empty()) {
        const Cursor smallest = fronts.top();
        fronts.pop();
        const Stream& source = streams[smallest.stream];
        merged.push_back(source[smallest.index]);

        const std::size_t next = smallest.index + 1;
        if (next < source.size()) fronts.push({source[next].timestamp, smallest.stream, next});
    }
    return merged;
}

int main() {
    const std::vector<Stream> streams = {
        {{1, "A"}, {4, "A"}, {7, "A"}},
        {{2, "B"}, {4, "B"}, {9, "B"}},
        {},
        {{3, "D"}, {8, "D"}},
    };
    for (const LogEntry& entry : mergeStreams(streams)) {
        std::cout << entry.timestamp << " " << entry.message << "\n";
    }
    return 0;
}
`,
    notes: [
      text(
        "The heap holds small cursors and not whole log entries, so moving items inside it never copies a message.",
        "heap-এ পুরো log entry নয়, রাখা হয়েছে ছোট একটি cursor। তাই heap-এর ভেতরে item নড়াচড়া করলেও message copy হয় না।",
      ),
      text(
        "`std::priority_queue` keeps the largest item on top by default. `ComesLater` turns that around, which is why it uses `>` and not `<`.",
        "`std::priority_queue` স্বাভাবিকভাবে সবচেয়ে বড়টিকে উপরে রাখে। `ComesLater` সেটি উল্টে দেয়, তাই এখানে `<` নয়, `>` লেখা।",
      ),
      text(
        "Within one stream the order is safe without any extra key, because the second entry is added only after the first has left.",
        "একই stream-এর ভেতরের ক্রম ঠিক রাখতে বাড়তি কিছু লাগে না। প্রথম entry বের হওয়ার পরই দ্বিতীয়টি heap-এ ঢোকে।",
      ),
    ],
  },
  references: cite("wiki-kway", "gfg-merge-k", "py-heapq", "nist-stable", "cppref-pq"),
};
