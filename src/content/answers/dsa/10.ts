import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace, vars, type Marks } from "../builders";

/** Says what stands to the left of index `i` and what it multiplies to. */
function leftSide(nums: number[], i: number) {
  if (i === 1) return text(`Only ${nums[0]} stands to the left of index 1.`, `index 1-এর বাঁয়ে আছে শুধু ${nums[0]}।`);
  const factors = nums.slice(0, i);
  const product = factors.reduce((total, factor) => total * factor, 1);
  return text(
    `Left of index ${i} we have ${factors.join(" × ")} = ${product}.`,
    `index ${i}-এর বাঁয়ে আছে ${factors.join(" × ")} = ${product}।`,
  );
}

/** Runs both passes and records the result array after every write. */
function record(nums: number[]): FrameInput[] {
  const n = nums.length;
  const result: (number | string)[] = nums.map(() => "–");
  const panels = (
    products: { prefix: number | string; suffix: number | string },
    changed: string[],
    inputMarks: Marks,
    resultMarks: Marks,
    pointers: Record<string, number>,
  ) => [
    array(nums, { label: "nums", marks: inputMarks, pointers }),
    array(result, { label: "result", marks: resultMarks }),
    vars(products, changed),
  ];

  const frames = [
    frame(
      text("Two passes, one output array", "দুবার ঘোরা, একটিই output array"),
      text(
        "Each answer is (everything on the left) × (everything on the right). The first pass writes the left part, the second multiplies in the right part.",
        "প্রতিটি উত্তর = (বাঁ দিকের সব) × (ডান দিকের সব)। প্রথমবার গিয়ে বাঁ দিকের অংশ লিখব, দ্বিতীয়বার তাতে ডান দিকের অংশ গুণ করব।",
      ),
      panels({ prefix: 1, suffix: 1 }, [], {}, {}, {}),
    ),
  ];

  let prefix = 1;
  for (let i = 0; i < n; i++) {
    result[i] = prefix;
    frames.push(
      frame(
        text(`Left pass, index ${i}`, `বাঁ থেকে ডানে, index ${i}`),
        i === 0
          ? text(
              "Nothing stands to the left of the first element, so its left part is 1. Multiplying by 1 changes nothing.",
              "প্রথম element-এর বাঁয়ে কিছু নেই, তাই তার বাঁ দিকের অংশ 1। 1 দিয়ে গুণ করলে কিছুই বদলায় না।",
            )
          : text(
              `${leftSide(nums, i).en} We store ${prefix} here. The element at index ${i} is not part of it.`,
              `${leftSide(nums, i).bn} এখানে ${prefix} লিখে রাখি। index ${i}-এর element নিজে এর মধ্যে নেই।`,
            ),
        panels({ prefix, suffix: 1 }, ["prefix"], { window: range(0, i - 1), active: [i] }, { active: [i] }, { i }),
      ),
    );
    prefix *= nums[i];
  }

  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    const left = Number(result[i]);
    result[i] = left * suffix;
    frames.push(
      frame(
        text(`Right pass, index ${i}`, `ডান থেকে বাঁয়ে, index ${i}`),
        i === n - 1
          ? text(
              `Nothing stands to the right of the last element, so ${left} × 1 = ${result[i]} is already its answer.`,
              `শেষ element-এর ডানে কিছু নেই। তাই ${left} × 1 = ${result[i]}, এটিই তার উত্তর।`,
            )
          : text(
              `The right side of index ${i} multiplies to ${suffix}. The stored left part was ${left}, so the answer is ${left} × ${suffix} = ${result[i]}.`,
              `index ${i}-এর ডান দিকের গুণফল ${suffix}। আগে লেখা বাঁ দিকের অংশ ছিল ${left}। তাই উত্তর ${left} × ${suffix} = ${result[i]}।`,
            ),
        panels(
          { prefix: "–", suffix },
          ["suffix"],
          { window: range(i + 1, n - 1), active: [i] },
          { done: range(i, n - 1), active: [i] },
          { i },
        ),
        i === 0 ? "success" : undefined,
      ),
    );
    suffix *= nums[i];
  }
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "The product of everything except position i is the product of what lies to its left times the product of what lies to its right. Make one pass from left to right and write each left product into the output array. Then come back from right to left, keep the right product in a single variable, and multiply it in. No division is needed, so zeros need no special case. It takes O(n) time and O(1) extra space, because the output array does not count. One detail to mention: a running product can overflow a signed `int` even when every final answer fits.",
    "i বাদে বাকি সবার গুণফল মানে, i-এর বাঁ দিকের গুণফল × ডান দিকের গুণফল। প্রথমে বাঁ থেকে ডানে গিয়ে প্রতিটি জায়গার বাঁ দিকের গুণফল output array-তেই লিখুন। তারপর ডান থেকে বাঁয়ে ফিরুন। ডান দিকের গুণফল একটি variable-এ রাখুন আর সেটি গুণ করতে করতে আসুন। ভাগ করতে হয় না, তাই শূন্যের জন্য আলাদা কিছু লাগে না। সময় O(n), বাড়তি space O(1), কারণ output array হিসাবে ধরা হয় না। একটি কথা বলতে ভুলবেন না: সব উত্তর 32 bit-এ আঁটলেও মাঝপথের গুণফল signed `int`-এ overflow করতে পারে।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You return an array of the same length. Position i of it holds the product of all input elements except the one at i.",
            "input যত বড়, ঠিক তত বড় একটি array return করতে হবে। তার i নম্বর ঘরে থাকবে i-এর element বাদে বাকি সবগুলোর গুণফল।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**No division.** Otherwise you could multiply everything once and divide by each element. That shortcut is blocked, and it would fail on a zero anyway.",
              "**ভাগ করা যাবে না।** নইলে সব একবার গুণ করে প্রতিটি element দিয়ে ভাগ করলেই হতো। সেই পথ বন্ধ, আর শূন্য থাকলে সেটি এমনিতেও চলত না।",
            ),
            text(
              "**Zeros are allowed.** One zero makes every answer 0 except its own. Two zeros make every answer 0.",
              "**শূন্য থাকতে পারে।** একটি শূন্য থাকলে তার নিজের ঘর ছাড়া বাকি সব উত্তর 0। দুটি থাকলে সব উত্তরই 0।",
            ),
            text(
              "**O(1) extra space, output excluded.** The array you return is free to use, so it can hold half-finished work.",
              "**বাড়তি space O(1), output বাদে।** যে array-টি return করবেন, সেটি হিসাবে পড়ে না। তাই আধা-তৈরি কাজও সেখানে রাখা যায়।",
            ),
            text(
              "**Every product fits in 32 bits.** This promise covers the final answers. It says nothing about the values you compute on the way.",
              "**প্রতিটি গুণফল 32-bit integer-এ আঁটে।** এই কথা দেওয়া হয়েছে শেষ উত্তরগুলো নিয়ে। মাঝপথে যা হিসাব করবেন, তা নিয়ে কিছু বলা নেই।",
            ),
          ],
        },
        {
          type: "example",
          input: "nums = [2, 3, 4, 5]",
          output: "[60, 40, 30, 24]",
          text: text(
            "The first answer is 3 × 4 × 5 = 60. The second is 2 × 4 × 5 = 40. Notice that both contain 4 × 5, so computing each one from scratch repeats work.",
            "প্রথম উত্তর 3 × 4 × 5 = 60, দ্বিতীয়টি 2 × 4 × 5 = 40। দুটিতেই 4 × 5 আছে। তাই প্রতিটি শূন্য থেকে হিসাব করলে একই কাজ বারবার হয়।",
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
              title: text("Multiply everything, for every position", "প্রতিটি জায়গার জন্য সব গুণ করা"),
              text: text(
                "Two nested loops give the right answer in O(n²). Neighbouring positions multiply almost the same numbers, and that is the waste to remove.",
                "দুটি loop দিয়ে O(n²)-এ ঠিক উত্তরই আসে। কিন্তু পাশাপাশি দুটি জায়গার জন্য প্রায় একই সংখ্যাগুলো আবার গুণ হচ্ছে। এই অপচয়টুকুই সরাতে হবে।",
              ),
            },
            {
              title: text("Split the answer at position i", "i-এর জায়গায় উত্তরটি দুভাগ করুন"),
              text: text(
                "Leaving out one element cuts the array into a left part and a right part. The answer is the product of the left part times the product of the right part.",
                "একটি element বাদ দিলে array দুভাগ হয়ে যায়, বাঁ দিক আর ডান দিক। দুই দিকের গুণফল গুণ করলেই উত্তর।",
              ),
            },
            {
              title: text("Reuse the previous left product", "আগের গুণফল কাজে লাগান"),
              text: text(
                "The left product of i + 1 is the left product of i times `nums[i]`. This running value is called a **prefix product**. The same idea from the other end gives the **suffix product**.",
                "i + 1-এর বাঁ দিকের গুণফল হলো i-এর বাঁ দিকের গুণফল × `nums[i]`। চলতে চলতে জমা হওয়া এই মানকে বলে **prefix product**। উল্টো দিক থেকে একইভাবে পাওয়া যায় **suffix product**।",
              ),
            },
            {
              title: text("Drop the helper arrays", "বাড়তি array দুটি বাদ দিন"),
              text: text(
                "Storing both products in their own arrays costs O(n) space. Write the prefix products straight into the output instead. On the way back only the current suffix product is needed, and one variable holds it.",
                "দুটি গুণফল আলাদা array-তে রাখলে O(n) space যায়। তার বদলে prefix product সরাসরি output-এ লিখুন। ফেরার পথে লাগে শুধু এই মুহূর্তের suffix product, তার জন্য একটি variable-ই যথেষ্ট।",
              ),
            },
            {
              title: text("Use the product first, update it second", "আগে ব্যবহার, পরে update"),
              text: text(
                "At each position, use the running product before you multiply `nums[i]` into it. That order is what keeps the element out of its own answer.",
                "প্রতিটি জায়গায় জমানো গুণফল আগে ব্যবহার করুন, তারপর তাতে `nums[i]` গুণ করুন। এই ক্রমের কারণেই কোনো element নিজের উত্তরে ঢুকে পড়ে না।",
              ),
            },
          ],
        },
        trace(
          text("Left products out, right products back", "যাওয়ার পথে বাঁ দিক, ফেরার পথে ডান দিক"),
          {
            active: text("the position being written", "এখন যে ঘরে লেখা হচ্ছে"),
            window: text("elements inside the running product", "যে element-গুলো গুণফলে আছে"),
            done: text("final answer", "চূড়ান্ত উত্তর"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record([2, 3, 4, 5]) },
            { id: "one-zero", label: text("One zero", "একটি শূন্য"), frames: record([2, 0, 3, 4]) },
            { id: "two-zeros", label: text("Two zeros", "দুটি শূন্য"), frames: record([4, 0, 5, 0]) },
          ],
        ),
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
              "**One element:** nothing is left to multiply. The product of no numbers is 1, so `[7]` gives `[1]`.",
              "**একটিমাত্র element:** গুণ করার মতো আর কিছুই থাকে না। কোনো সংখ্যা না থাকলে গুণফল ধরা হয় 1, তাই `[7]`-এর উত্তর `[1]`।",
            ),
            text(
              "**Empty input:** both loops simply do not run, and the result is empty. Check that your code does not read the last element first.",
              "**খালি input:** দুটি loop-এর কোনোটিই চলে না, ফলও খালি। শুধু দেখুন, code যেন শুরুতেই শেষ element পড়তে না যায়।",
            ),
            text(
              "**Zeros:** a zero enters the running product and stays there, which is correct for every position beyond it. Its own answer uses only the other elements.",
              "**শূন্য:** শূন্য একবার জমানো গুণফলে ঢুকলে সেটি 0-ই থাকে। তার পরের সব জায়গার জন্য সেটিই ঠিক। আর শূন্যের নিজের উত্তরে থাকে শুধু অন্যরা।",
            ),
          ],
        },
        {
          type: "heading",
          text: text("Overflow on the way to an answer that fits", "উত্তর আঁটে, কিন্তু মাঝপথে overflow"),
        },
        {
          type: "text",
          text: text(
            "If the right part is not zero, the left product can be no larger in size than the answer itself. That sounds safe, but it leaves three gaps. In C++, overflowing a signed `int` is undefined behavior, even if the bad value is never used.",
            "ডান দিকের গুণফল শূন্য না হলে বাঁ দিকের গুণফল মাপে উত্তরের চেয়ে বড় হতে পারে না। শুনে নিরাপদ মনে হয়, কিন্তু তিনটি ফাঁক থেকে যায়। C++-এ signed `int` overflow করলে তা undefined behavior, ভুল মানটি পরে কাজে না লাগলেও।",
          ),
        },
        {
          type: "table",
          caption: text(
            "All answers fit in a signed 32-bit integer, but a running product does not",
            "সব উত্তর signed 32-bit integer-এ আঁটে, কিন্তু মাঝপথের গুণফল আঁটে না",
          ),
          headers: [text("Input", "Input"), text("Answers", "উত্তর"), text("What overflows", "কোথায় overflow")],
          rows: [
            [
              text("`[100000, 100000, 0, 0]`", "`[100000, 100000, 0, 0]`"),
              text("all 0", "সব 0"),
              text(
                "The left product at index 2 is 10,000,000,000. A later zero hides it from every answer.",
                "index 2-এর বাঁ দিকের গুণফল 10,000,000,000। পরের শূন্যের কারণে কোনো উত্তরে সেটি দেখা যায় না।",
              ),
            ],
            [
              text("`[65536, 65536]`", "`[65536, 65536]`"),
              text("65536, 65536", "65536, 65536"),
              text(
                "The last update of the loop computes 2³², although no answer needs it.",
                "loop-এর শেষ update-এ 2³² হিসাব হয়, যদিও কোনো উত্তরে সেটি লাগে না।",
              ),
            ],
            [
              text("`[65536, 32768, -1, -1]`", "`[65536, 32768, -1, -1]`"),
              text("32768, 65536, −2³¹, −2³¹", "32768, 65536, −2³¹, −2³¹"),
              text(
                "The left product at index 2 is +2³¹, one more than the largest `int`. The answer −2³¹ does fit.",
                "index 2-এর বাঁ দিকের গুণফল +2³¹, যা সবচেয়ে বড় `int`-এর চেয়ে 1 বেশি। অথচ উত্তর −2³¹ ঠিকই আঁটে।",
              ),
            ],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Why unsigned arithmetic is exact here", "unsigned-এ হিসাব করলে উত্তর কেন ঠিক থাকে"),
          text: text(
            "`long long` only moves the limit: four values of 100,000 before two zeros give 10²⁰, which overflows 64 bits as well. Unsigned 32-bit multiplication is defined to keep the lowest 32 bits of the true product. The final answer fits in 32 bits, so those bits are the whole answer.",
            "`long long` নিলে সীমাটা শুধু একটু দূরে সরে: দুটি শূন্যের আগে চারটি 100,000 থাকলে গুণফল 10²⁰, যা 64 bit-এও আঁটে না। unsigned 32-bit গুণে নিয়মই হলো আসল গুণফলের শেষ 32টি bit রেখে দেওয়া। শেষ উত্তর 32 bit-এ আঁটে, তাই ওই bit-গুলোতেই পুরো উত্তর থাকে।",
          ),
        },
      ],
    },
    {
      id: "complexity",
      title: text("Time and space complexity", "Time ও space complexity"),
      blocks: [
        {
          type: "complexity",
          rows: [
            {
              approach: text("Left products in the output, right product in a variable", "বাঁ দিক output-এ, ডান দিক একটি variable-এ"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "Two passes, with three multiplications per element in total. The output array itself is O(n), but the question excludes it.",
                "দুবার ঘোরা, প্রতি element-এ সব মিলিয়ে তিনটি গুণ। output array নিজে O(n), তবে প্রশ্নে সেটি হিসাবের বাইরে রাখা হয়েছে।",
              ),
              chosen: true,
            },
            {
              approach: text("Separate prefix and suffix arrays", "prefix আর suffix-এর আলাদা array"),
              time: "O(n)",
              space: "O(n)",
              why: text(
                "The same idea with two helper arrays. It is easier to explain first and then improve.",
                "একই চিন্তা, শুধু দুটি বাড়তি array লাগে। আগে এটি বুঝিয়ে তারপর উন্নত করা সহজ।",
              ),
            },
            {
              approach: text("Total product and division", "মোট গুণফল আর ভাগ"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "Not allowed here. It also needs separate cases for one zero and for several zeros, and the total product may not fit in 32 bits.",
                "এখানে নিষেধ। তা ছাড়া একটি শূন্য আর একাধিক শূন্যের জন্য আলাদা ব্যবস্থা লাগে, মোট গুণফলও 32 bit-এ না-ও আঁটতে পারে।",
              ),
            },
            {
              approach: text("Nested loops", "দুটি loop"),
              time: "O(n²)",
              space: "O(1)",
              why: text(
                "Every position multiplies the other n − 1 elements again.",
                "প্রতিটি জায়গার জন্য বাকি n − 1টি element আবার গুণ করতে হয়।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "“Everything except me” usually splits into “everything before me” and “everything after me”.",
      "“আমি বাদে সবাই” কথাটি প্রায়ই দুভাগ করা যায়: “আমার আগের সবাই” আর “আমার পরের সবাই”।",
    ),
    text(
      "The output array can store intermediate results when it does not count as extra space.",
      "output array যখন বাড়তি space হিসেবে ধরা হয় না, তখন মাঝপথের ফল সেখানেই রাখা যায়।",
    ),
    text(
      "Avoiding division removes the special cases for zero.",
      "ভাগ না করলে শূন্যের জন্য আলাদা কোনো শর্ত লেখা লাগে না।",
    ),
    text(
      "A promise that the answers fit is not a promise about the steps before them. Check the running values too.",
      "উত্তর আঁটবে বলা মানে মাঝের হিসাবও আঁটবে, তা নয়। চলতি মানগুলোও যাচাই করুন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <cstddef>
#include <cstdint>
#include <iostream>
#include <vector>

std::vector<int> productExceptSelf(const std::vector<int>& nums) {
    const std::size_t n = nums.size();
    std::vector<int> result(n);

    // Running products may leave the range of int even when every answer fits.
    // Unsigned arithmetic wraps around safely and keeps the low 32 bits exact.
    std::uint32_t prefix = 1;
    for (std::size_t i = 0; i < n; ++i) {
        result[i] = static_cast<int>(prefix);  // product of everything before i
        prefix *= static_cast<std::uint32_t>(nums[i]);
    }

    std::uint32_t suffix = 1;
    for (std::size_t i = n; i-- > 0;) {
        result[i] = static_cast<int>(static_cast<std::uint32_t>(result[i]) * suffix);
        suffix *= static_cast<std::uint32_t>(nums[i]);
    }
    return result;
}

int main() {
    const std::vector<int> result = productExceptSelf({2, 3, 4, 5});

    std::cout << "[";
    for (std::size_t i = 0; i < result.size(); ++i) {
        std::cout << (i == 0 ? "" : ", ") << result[i];
    }
    std::cout << "]\n";  // [60, 40, 30, 24]
    return 0;
}
`,
    notes: [
      text(
        "`prefix` and `suffix` are `std::uint32_t` for the reason given under edge cases. Negative inputs work too, because the low 32 bits of a product do not depend on whether you read them as signed.",
        "`prefix` আর `suffix` কেন `std::uint32_t`, তা edge case-এ বলা হয়েছে। ঋণাত্মক input-এও সমস্যা নেই, কারণ signed বা unsigned যেভাবেই ধরুন, গুণফলের শেষ 32 bit একই থাকে।",
      ),
      text(
        "Converting a large unsigned value back to `int` gives the expected negative number. C++20 guarantees it. Earlier standards leave it to the compiler, and GCC, Clang and MSVC all do the same thing.",
        "বড় unsigned মানকে `int`-এ ফেরালে ঠিক ঋণাত্মক সংখ্যাটিই পাওয়া যায়। C++20 এর নিশ্চয়তা দেয়। আগের standard-এ বিষয়টি compiler-এর ওপর ছাড়া ছিল, তবে GCC, Clang আর MSVC তিনটিই একই কাজ করে।",
      ),
      text(
        "`i-- > 0` counts down safely with an unsigned index. Writing `i >= 0` would never become false.",
        "unsigned index দিয়ে নিচের দিকে গুনতে `i-- > 0` নিরাপদ। `i >= 0` লিখলে শর্তটি কখনোই মিথ্যা হতো না।",
      ),
    ],
  },
  references: cite("gfg-product", "tih-array", "google-binsearch-bug"),
};
