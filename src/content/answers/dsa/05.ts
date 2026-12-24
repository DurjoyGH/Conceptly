import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { text } from "../builders";

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "The bracket that was opened last must be closed first, and that is exactly the order a stack gives back. I read the text once and ignore everything that is not a bracket. An opening bracket is pushed. A closing bracket must match the top of the stack, which is then popped. The text is balanced if no check fails and the stack is empty at the end. Time is O(n), and space is O(n) in the worst case.",
    "যে bracket সবার শেষে খোলা হয়েছে, বন্ধ হতে হবে সেটিকেই সবার আগে। stack ঠিক এই ক্রমেই জিনিস ফেরত দেয়। লেখাটি একবার পড়ব, bracket ছাড়া বাকি সব এড়িয়ে যাব। খোলার bracket পেলে push। বন্ধের bracket পেলে সেটিকে stack-এর একদম উপরেরটির সঙ্গে মিলতে হবে, মিললে pop। কোথাও না আটকালে এবং শেষে stack খালি থাকলে লেখাটি balanced। সময় O(n), সবচেয়ে খারাপ ক্ষেত্রে space-ও O(n)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "The input is ordinary source code: names, commas, spaces and brackets. Only the six characters `(`, `)`, `[`, `]`, `{` and `}` decide the answer. Once you ignore the rest, the text can go wrong in just three ways.",
            "input হলো সাধারণ source code: নাম, কমা, ফাঁকা জায়গা আর bracket। উত্তর ঠিক করে শুধু ছয়টি character: `(`, `)`, `[`, `]`, `{` আর `}`। বাকি সব সরিয়ে রাখলে দেখবেন, ভুল হতে পারে মাত্র তিনভাবে।",
          ),
        },
        {
          type: "list",
          ordered: true,
          items: [
            text(
              "**Wrong type or order:** the closing bracket does not match the one opened most recently, as in `([)]`.",
              "**ধরন বা ক্রম ভুল:** সবশেষে যেটি খোলা হয়েছে, বন্ধের bracket-টি তার জোড়া নয়। যেমন `([)]`।",
            ),
            text(
              "**Nothing to close:** a closing bracket arrives when nothing is open, as in `a)`.",
              "**বন্ধ করার কিছু নেই:** কোনো bracket খোলা নেই, অথচ বন্ধেরটি চলে এসেছে। যেমন `a)`।",
            ),
            text(
              "**Left open:** the text ends while a bracket is still waiting, as in `f(x`.",
              "**খোলা থেকে গেছে:** লেখা শেষ, কিন্তু একটি bracket তখনও জোড়ার অপেক্ষায়। যেমন `f(x`।",
            ),
          ],
        },
        {
          type: "example",
          input: '"fn(a[0], {b})"',
          output: "true",
          text: text(
            "Without the other characters this is `([]{})`. The square and curly pairs sit side by side, and both are inside the round pair.",
            "অন্য character বাদ দিলে থাকে `([]{})`। দ্বিতীয় আর তৃতীয় বন্ধনীর জোড়া দুটি পাশাপাশি, দুটিই আছে প্রথম বন্ধনীর ভেতরে।",
          ),
        },
        {
          type: "note",
          tone: "warning",
          title: text("Counting is not enough", "শুধু গুনে মেলালে হবে না"),
          text: text(
            "`([)]` has one opening and one closing bracket of each type, and it is still wrong. Counters remember how many brackets are open, but not which one was opened last.",
            "`([)]`-এ প্রতিটি ধরনের একটি খোলা আর একটি বন্ধের bracket আছে, তবু এটি ভুল। counter বলতে পারে কয়টি খোলা আছে, কিন্তু সবশেষে কোনটি খোলা হয়েছিল তা বলতে পারে না।",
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
              title: text("Ask what may close next", "এরপর কোনটি বন্ধ হতে পারে?"),
              text: text(
                "After `f({[`, the only closing bracket allowed is `]`. Before anything else can close, the newest open bracket has to.",
                "`f({[` পর্যন্ত পড়ার পর বন্ধ হতে পারে শুধু `]`। সবচেয়ে নতুন খোলা bracket-টি বন্ধ না হলে তার আগের কোনোটিই বন্ধ হতে পারে না।",
              ),
            },
            {
              title: text("Name the pattern", "নিয়মটি চিনে নিন"),
              text: text(
                "Last opened, first closed. That is last in, first out, which is what a stack does. Whenever the newest unfinished item must be finished first, think of a stack.",
                "যে শেষে খোলে, সে আগে বন্ধ হয়। এর নামই last in, first out, আর stack কাজ করে এভাবেই। সবচেয়ে নতুন অসমাপ্ত কাজটি যেখানে আগে শেষ করতে হয়, সেখানেই stack-এর কথা ভাবুন।",
              ),
            },
            {
              title: text("Decide for each character", "প্রতিটি character দেখে সিদ্ধান্ত নিন"),
              text: text(
                "Opening bracket: push it. Closing bracket: if the stack is empty or its top is of another type, return `false`, otherwise pop. Anything else: do nothing.",
                "খোলার bracket হলে push করুন। বন্ধের bracket হলে দেখুন stack খালি কি না, বা উপরেরটি অন্য ধরনের কি না। হলে `false` return করুন, না হলে pop। অন্য কিছু হলে কিছুই করবেন না।",
              ),
            },
            {
              title: text("Look at the stack once more", "শেষে আরেকবার stack দেখুন"),
              text: text(
                "The text is balanced only if the stack is empty now. If you return `true` without this check, `f(x` passes by mistake.",
                "এখন stack খালি থাকলে তবেই লেখাটি balanced। এটি না দেখে `true` return করলে `f(x`-ও ভুল করে পাস করে যায়।",
              ),
            },
          ],
        },
        {
          type: "visual",
          component: "simulation",
          id: "bracket-stack",
          caption: text(
            "Each example ends in a different way. The box accepts brackets only, so for the sample type ([]{}), which is what remains after the other characters are ignored.",
            "প্রতিটি উদাহরণ আলাদাভাবে শেষ হয়। ঘরটিতে শুধু bracket লেখা যায়। তাই প্রশ্নের উদাহরণটি দেখতে লিখুন ([]{}), অন্য character বাদ দিলে যেটুকু থাকে।",
          ),
        },
        {
          type: "analogy",
          scene: "plates",
          title: text("A stack of plates", "একটির ওপর একটি প্লেট"),
          text: text(
            "Clean plates are piled up at a wedding. You add a plate on top and take a plate from the top. To reach a lower plate, you must first lift the ones above it.",
            "বিয়েবাড়িতে ধোয়া প্লেট একটির ওপর একটি রাখা হয়। নতুন প্লেট বসে উপরে, নেওয়াও হয় উপর থেকে। নিচের কোনো প্লেট নিতে হলে আগে তার উপরেরগুলো তুলতে হবে।",
          ),
          pairs: [
            {
              real: text("The pile", "প্লেটের স্তূপ"),
              concept: text("Brackets still open", "এখনো খোলা bracket"),
              why: text(
                "Every plate in the pile is waiting to be taken. Every bracket in the stack is waiting for its partner.",
                "স্তূপের প্রতিটি প্লেট তুলে নেওয়ার অপেক্ষায় থাকে। stack-এর প্রতিটি bracket থাকে তার জোড়ার অপেক্ষায়।",
              ),
            },
            {
              real: text("Putting a plate on top", "উপরে একটি প্লেট রাখা"),
              concept: text("push", "push"),
              why: text(
                "A newly opened bracket covers the older ones, because it has to be closed before they can be.",
                "নতুন খোলা bracket আগেরগুলোকে ঢেকে দেয়, কারণ আগে এটি বন্ধ না হলে ওগুলো বন্ধ হতে পারে না।",
              ),
            },
            {
              real: text("Taking the top plate", "উপরের প্লেটটি তোলা"),
              concept: text("pop", "pop"),
              why: text(
                "A matching closing bracket removes the top one, and the bracket below it becomes the next to close.",
                "জোড়া মিললে উপরের bracket-টি সরে যায়। তার নিচেরটি তখন উপরে আসে, এবার বন্ধ হওয়ার পালা তার।",
              ),
            },
          ],
          limit: text(
            "All plates are alike, but brackets have types. The code must also check that the top one is the right kind.",
            "সব প্লেট একরকম, কিন্তু bracket-এর ধরন আছে। তাই code-কে এটিও দেখতে হয় যে উপরেরটি ঠিক ধরনের কি না।",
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
              "**Empty text, or text with no brackets:** nothing is ever pushed, so the stack is empty at the end and the answer is `true`.",
              "**খালি লেখা, বা একটিও bracket নেই:** stack-এ কিছুই ওঠে না, শেষেও খালি থাকে। তাই উত্তর `true`।",
            ),
            text(
              "**A closing bracket comes first:** the stack is empty. Calling `top()` on an empty `std::stack` is undefined behavior, so test `empty()` before it.",
              "**শুরুতেই বন্ধের bracket:** stack তখন খালি। খালি `std::stack`-এ `top()` call করা undefined behavior, তাই আগে `empty()` দেখে নিন।",
            ),
            text(
              "**The odd length shortcut:** when a string holds only brackets, an odd length proves it is wrong. Here it does not. `a()` has three characters and is balanced.",
              "**বিজোড় দৈর্ঘ্যের shortcut:** string-এ শুধু bracket থাকলে বিজোড় দৈর্ঘ্য মানেই ভুল। এখানে সেটি খাটে না। `a()`-তে character তিনটি, তবু balanced।",
            ),
            text(
              "**Brackets inside quotes or comments:** in the code `print(\")\")`, the quoted bracket is only text, but this check treats it as real and answers `false`. The question does not ask for more. A real editor first splits the code into tokens.",
              "**উদ্ধৃতি বা comment-এর ভেতরের bracket:** `print(\")\")`-এ উদ্ধৃতির ভেতরের bracket-টি নিছক লেখা। কিন্তু এই যাচাই সেটিকেও আসল ধরে `false` বলবে। প্রশ্নে এর বেশি চাওয়া হয়নি। সত্যিকারের editor আগে code-কে token-এ ভাগ করে নেয়।",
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
          type: "complexity",
          rows: [
            {
              approach: text("Stack", "Stack"),
              time: "O(n)",
              space: "O(n)",
              why: text(
                "Every character is read once, and each bracket is pushed and popped at most once. The stack only holds brackets that are open right now, so the worst case is text like `((((`.",
                "প্রতিটি character একবার পড়া হয়, আর প্রতিটি bracket বড়জোর একবার push ও একবার pop হয়। stack-এ থাকে শুধু এই মুহূর্তে খোলা bracket-গুলো। তাই সবচেয়ে খারাপ ক্ষেত্র `((((`-এর মতো লেখা।",
              ),
              chosen: true,
            },
            {
              approach: text("Delete matching pairs until nothing changes", "জোড়া মুছতে থাকা, যতক্ষণ মোছা যায়"),
              time: "O(n²)",
              space: "O(n)",
              why: text(
                "Removing `()`, `[]` and `{}` again and again also works. With deep nesting, each round removes one pair and scans the whole text again.",
                "বারবার `()`, `[]` আর `{}` মুছে গেলেও উত্তর পাওয়া যায়। তবে bracket অনেক গভীরে থাকলে প্রতিবার মোছে মাত্র একটি জোড়া, অথচ পুরো লেখা আবার পড়তে হয়।",
              ),
            },
            {
              approach: text("One counter, for a single bracket type", "একটি counter, bracket এক ধরনের হলে"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "With only `(` and `)`, a count that never drops below zero and ends at zero is enough. It does not work for three types.",
                "শুধু `(` আর `)` থাকলে একটি counter-ই যথেষ্ট: মাঝে কখনো শূন্যের নিচে নামবে না, শেষে ঠিক শূন্য হবে। তিন ধরনের bracket-এ এটি চলে না।",
              ),
            },
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("A useful follow-up for an editor", "editor-এর জন্য একটি কাজের সংযোজন"),
          text: text(
            "An editor should show where the problem is. Push the position of each opening bracket together with the bracket. If something is still open at the end, the stack tells you exactly which one to underline.",
            "ভুলটি কোথায়, editor-কে সেটিও দেখাতে হয়। তাই খোলার bracket-এর সঙ্গে তার অবস্থানও push করুন। শেষে কিছু খোলা থেকে গেলে stack-ই বলে দেবে, ঠিক কোন জায়গায় দাগ দিতে হবে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "When the newest open item must be finished first, reach for a stack.",
      "সবচেয়ে নতুন খোলা জিনিসটি আগে শেষ করতে হলে stack নিন।",
    ),
    text(
      "Equal counts do not prove balance, because order matters too.",
      "সংখ্যায় মিললেই balanced নয়, ক্রমও মিলতে হবে।",
    ),
    text(
      "Three things can go wrong: a wrong partner, nothing to close, and something left open.",
      "ভুল হতে পারে তিনভাবে: জোড়া ভুল, বন্ধ করার কিছু নেই, আর কিছু খোলা থেকে গেছে।",
    ),
    text(
      "Reread the exact wording. A shortcut from a similar question, such as the odd length test, may be wrong here.",
      "প্রশ্নের কথাগুলো খুঁটিয়ে পড়ুন। কাছাকাছি আরেকটি প্রশ্নের shortcut, যেমন বিজোড় দৈর্ঘ্যের পরীক্ষা, এখানে ভুল হতে পারে।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <iostream>
#include <stack>
#include <string>

// Returns the opening bracket that belongs to a closing one.
char openingFor(char closing) {
    switch (closing) {
        case ')': return '(';
        case ']': return '[';
        default:  return '{';
    }
}

bool isBalanced(const std::string& source) {
    std::stack<char> open;
    for (char c : source) {
        if (c == '(' || c == '[' || c == '{') {
            open.push(c);
        } else if (c == ')' || c == ']' || c == '}') {
            // A closing bracket must match the most recent open one.
            if (open.empty() || open.top() != openingFor(c)) {
                return false;
            }
            open.pop();
        }
        // Any other character cannot affect the answer.
    }
    return open.empty();  // anything left was never closed
}

int main() {
    std::cout << std::boolalpha;
    std::cout << isBalanced("fn(a[0], {b})") << "\n";  // true
    std::cout << isBalanced("([)]") << "\n";           // false
    return 0;
}
`,
    notes: [
      text(
        "`open.empty()` comes before `open.top()`. C++ stops evaluating `||` as soon as the left side is true, so `top()` never runs on an empty stack.",
        "`open.top()`-এর আগে আছে `open.empty()`। বাঁ দিক true হলে C++ `||`-এর ডান দিক আর দেখেই না। তাই খালি stack-এ `top()` কখনো call হয় না।",
      ),
      text(
        "The two conditions list all six brackets explicitly. If the second one were a plain `else`, every letter and comma would be treated as a closing bracket.",
        "দুটি শর্তে ছয়টি bracket-ই আলাদা করে লেখা আছে। দ্বিতীয়টিতে শুধু `else` লিখলে প্রতিটি অক্ষর আর কমাকেও বন্ধের bracket ধরা হতো।",
      ),
    ],
  },
  references: cite("gfg-valid-paren", "algs4-stacks-queues", "hackerrank-warmup"),
};
