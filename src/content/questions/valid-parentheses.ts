import type { QuestionInput } from "@/domain/question";

export const validParentheses: QuestionInput = {
  slug: "valid-parentheses",
  order: 2,
  category: "dsa",
  kind: "problem",
  difficulty: "junior",
  readingMinutes: 7,
  title: { en: "Valid parentheses", bn: "Valid Parentheses" },
  prompt: {
    en: "Given a string containing (), {} and [], determine whether the brackets are properly balanced. How would you solve this problem using a stack?",
    bn: "একটি string-এ (), {} আর [] আছে। bracket-গুলো ঠিকভাবে মিলেছে কি না বের করুন। Stack ব্যবহার করে সমস্যাটি কীভাবে সমাধান করবেন?",
  },
  shortAnswer: {
    en: "The bracket opened last must be closed first, and a stack gives you exactly that order. Push every opening bracket. When a closing one arrives, it must match the top of the stack, which you then pop. The string is valid if the stack is empty at the end. Time and space are both O(n).",
    bn: "যে bracket সবশেষে খোলা হয়েছে, সেটিকেই সবার আগে বন্ধ হতে হবে। stack ঠিক এই ক্রমেই কাজ করে। খোলা bracket পেলে push করুন। বন্ধ bracket এলে সেটি stack-এর উপরেরটির সঙ্গে মিলতে হবে, মিললে pop করুন। শেষে stack খালি থাকলে string-টি valid। time আর space দুটিই O(n)।",
  },
  sections: [
    {
      id: "statement",
      title: { en: "Problem statement", bn: "সমস্যাটি কী" },
      blocks: [
        {
          type: "text",
          text: {
            en: "You get a string `s` made only of the characters `(`, `)`, `{`, `}`, `[` and `]`. Return `true` if every opening bracket is closed by the same type of bracket, in the correct order. Otherwise return `false`.",
            bn: "আপনাকে একটি string `s` দেওয়া হবে, যেখানে শুধু `(`, `)`, `{`, `}`, `[` আর `]` আছে। প্রতিটি খোলা bracket একই ধরনের bracket দিয়ে এবং সঠিক ক্রমে বন্ধ হলে `true`, না হলে `false` return করুন।",
          },
        },
        {
          type: "table",
          caption: { en: "Examples", bn: "উদাহরণ" },
          headers: [
            { en: "s", bn: "s" },
            { en: "Answer", bn: "উত্তর" },
            { en: "Why", bn: "কারণ" },
          ],
          rows: [
            [
              { en: "`{[()]}`", bn: "`{[()]}`" },
              { en: "`true`", bn: "`true`" },
              { en: "Each pair sits fully inside the next", bn: "প্রতিটি জোড়া আরেকটির পুরোপুরি ভেতরে আছে" },
            ],
            [
              { en: "`([)]`", bn: "`([)]`" },
              { en: "`false`", bn: "`false`" },
              { en: "The counts are equal, but the order is wrong", bn: "সংখ্যায় সমান, কিন্তু ক্রম ভুল" },
            ],
            [
              { en: "`((`", bn: "`((`" },
              { en: "`false`", bn: "`false`" },
              { en: "Two brackets are never closed", bn: "দুটি bracket কখনো বন্ধ হয়নি" },
            ],
          ],
        },
      ],
    },
    {
      id: "breakdown",
      title: { en: "Problem breakdown", bn: "সমস্যাটি ভেঙে দেখি" },
      blocks: [
        {
          type: "text",
          text: {
            en: "A string can fail in only three ways. If you can name them, you have almost written the code.",
            bn: "একটি string মাত্র তিনভাবে ভুল হতে পারে। এই তিনটি বলতে পারলে code প্রায় লেখা হয়েই গেছে।",
          },
        },
        {
          type: "list",
          ordered: true,
          items: [
            {
              en: "**Wrong type or order:** a closing bracket does not match the most recent open one, as in `([)]`.",
              bn: "**ধরন বা ক্রম ভুল:** বন্ধ bracket-টি সবশেষে খোলা bracket-এর সঙ্গে মেলে না, যেমন `([)]`।",
            },
            {
              en: "**Nothing to close:** a closing bracket arrives when nothing is open, as in `())`.",
              bn: "**বন্ধ করার কিছু নেই:** কোনো bracket খোলা নেই, অথচ একটি বন্ধ bracket এসেছে, যেমন `())`।",
            },
            {
              en: "**Left open:** the string ends while something is still open, as in `((`.",
              bn: "**খোলা থেকে গেছে:** string শেষ, কিন্তু কোনো bracket এখনো খোলা, যেমন `((`।",
            },
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: { en: "Why counting is not enough", bn: "শুধু গুনলে হয় না কেন" },
          text: {
            en: "Many people first count opening and closing brackets. `([)]` has equal counts and is still wrong. Counting forgets the order, and this problem is all about order.",
            bn: "অনেকে প্রথমে খোলা আর বন্ধ bracket গোনেন। `([)]`-এ সংখ্যা সমান, তবু এটি ভুল। গুনলে ক্রমের কথা মনে থাকে না, অথচ এই সমস্যার মূল বিষয়ই হলো ক্রম।",
          },
        },
      ],
    },
    {
      id: "approach",
      title: { en: "Solution approach & thinking process", bn: "সমাধানের পথ ও চিন্তার ধাপ" },
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: { en: "Ask which bracket must close next", bn: "এরপর কোনটি বন্ধ হবে, সেটি ভাবুন" },
              text: {
                en: "After reading `{[(`, only `)` is allowed. It is always the most recent open bracket that has to close first. Last in, first out.",
                bn: "`{[(` পড়ার পর শুধু `)` আসতে পারে। সবসময় সবশেষে খোলা bracket-টিকেই আগে বন্ধ হতে হয়। যে শেষে আসে, সে আগে যায়।",
              },
            },
            {
              title: { en: "Match that rule to a data structure", bn: "নিয়মটির সঙ্গে মেলে এমন data structure খুঁজুন" },
              text: {
                en: "Last in, first out is the definition of a stack. This is the signal to look for: whenever the newest unfinished thing must be finished first, think of a stack.",
                bn: "Last in, first out মানেই stack। এই সংকেতটি মনে রাখুন: সবচেয়ে নতুন অসমাপ্ত কাজটি যখন আগে শেষ করতে হয়, তখন stack-এর কথা ভাবুন।",
              },
            },
            {
              title: { en: "Handle an opening bracket", bn: "খোলা bracket এলে" },
              text: {
                en: "Push it. The stack now remembers what we still owe.",
                bn: "push করুন। কোন কোন bracket বন্ধ করা বাকি, stack তা মনে রাখে।",
              },
            },
            {
              title: { en: "Handle a closing bracket", bn: "বন্ধ bracket এলে" },
              text: {
                en: "If the stack is empty or the top does not match, return `false` at once. If it matches, pop it.",
                bn: "stack খালি থাকলে বা উপরেরটির সঙ্গে না মিললে সঙ্গে সঙ্গে `false` return করুন। মিললে pop করুন।",
              },
            },
            {
              title: { en: "Check the end", bn: "শেষে যাচাই করুন" },
              text: {
                en: "The string is valid only if the stack is empty. Many candidates forget this line, and then `((` passes by mistake.",
                bn: "stack খালি থাকলেই string-টি valid। অনেকে এই লাইনটি ভুলে যান, তখন `((`-ও ভুল করে valid হয়ে যায়।",
              },
            },
          ],
        },
        {
          type: "visual",
          id: "bracket-stack",
          caption: {
            en: "Try all four examples. Each one ends in a different way.",
            bn: "চারটি উদাহরণই চালিয়ে দেখুন। প্রতিটি আলাদাভাবে শেষ হয়।",
          },
        },
        {
          type: "analogy",
          scene: "plates",
          title: { en: "A stack of plates", bn: "একটির ওপর একটি প্লেট" },
          text: {
            en: "At a wedding, clean plates are piled up. You add a plate on top and you take a plate from the top. Pulling one out of the middle would break the pile.",
            bn: "বিয়েবাড়িতে ধোয়া প্লেট একটির ওপর একটি রাখা হয়। নতুন প্লেট রাখা হয় উপরে, নেওয়াও হয় উপর থেকে। মাঝখান থেকে টানলে পুরো স্তূপ ভেঙে পড়বে।",
          },
          pairs: [
            {
              real: { en: "The pile of plates", bn: "প্লেটের স্তূপ" },
              concept: { en: "Brackets still open", bn: "এখনো খোলা bracket" },
              why: {
                en: "Everything in the pile is waiting. In our problem, each bracket in the stack is waiting for its partner.",
                bn: "স্তূপের প্রতিটি প্লেট অপেক্ষায় আছে। আমাদের সমস্যায় stack-এর প্রতিটি bracket তার জোড়ার অপেক্ষায় থাকে।",
              },
            },
            {
              real: { en: "Putting a plate on top", bn: "উপরে প্লেট রাখা" },
              concept: { en: "push", bn: "push" },
              why: {
                en: "A new opening bracket goes on top, because it must be closed before the ones below it.",
                bn: "নতুন খোলা bracket উপরে বসে, কারণ নিচেরগুলোর আগে এটিকেই বন্ধ হতে হবে।",
              },
            },
            {
              real: { en: "Taking the top plate", bn: "উপরের প্লেট নেওয়া" },
              concept: { en: "pop", bn: "pop" },
              why: {
                en: "A matching closing bracket removes the top one, and the next open bracket becomes the top.",
                bn: "মিলে যাওয়া বন্ধ bracket উপরেরটিকে সরিয়ে দেয়, আর তার নিচেরটি তখন উপরে চলে আসে।",
              },
            },
          ],
          limit: {
            en: "Plates are all the same. Brackets have types, so the code also checks that the top one is the right kind.",
            bn: "সব প্লেট একই রকম। কিন্তু bracket-এর ধরন আছে, তাই code-কে দেখতে হয় উপরেরটি সঠিক ধরনের কি না।",
          },
        },
      ],
    },
    {
      id: "edge-cases",
      title: { en: "Edge cases to mention", bn: "যেসব edge case বলা উচিত" },
      blocks: [
        {
          type: "list",
          items: [
            {
              en: "**Empty string:** nothing is wrong, so it is valid. Confirm this with the interviewer.",
              bn: "**খালি string:** কোনো ভুল নেই, তাই valid। তবে ইন্টারভিউয়ারের কাছে নিশ্চিত হয়ে নিন।",
            },
            {
              en: "**Odd length:** pairs always make an even length, so an odd one can be rejected before the loop starts.",
              bn: "**বিজোড় দৈর্ঘ্য:** জোড়ায় জোড়ায় থাকলে দৈর্ঘ্য জোড় হবেই। তাই বিজোড় হলে loop শুরুর আগেই string-টি বাতিল করা যায়।",
            },
            {
              en: "**Starts with a closing bracket:** the stack is empty. Reading `top()` on an empty `std::stack` is undefined behavior in C++, so check `empty()` first.",
              bn: "**শুরুতেই বন্ধ bracket:** stack তখন খালি। C++-এ খালি `std::stack`-এর `top()` পড়া undefined behavior, তাই আগে `empty()` দেখুন।",
            },
          ],
        },
      ],
    },
    {
      id: "complexity",
      title: { en: "Time and space complexity", bn: "Time ও space complexity" },
      blocks: [
        {
          type: "list",
          items: [
            {
              en: "**Time O(n):** we read each character once, and each one is pushed and popped at most once.",
              bn: "**Time O(n):** প্রতিটি character একবার পড়া হয়, আর সর্বোচ্চ একবার push ও একবার pop হয়।",
            },
            {
              en: "**Space O(n):** in the worst case, such as `((((`, every character ends up in the stack.",
              bn: "**Space O(n):** সবচেয়ে খারাপ ক্ষেত্রে, যেমন `((((`, সব character-ই stack-এ জমা হয়।",
            },
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: { en: "A common follow-up", bn: "এরপর যা জিজ্ঞেস করা হয়" },
          text: {
            en: "“Can you do it with O(1) space?” With only one type of bracket, yes: a counter that never goes below zero and ends at zero is enough. With three types you need to remember the order, so the stack stays.",
            bn: "“O(1) space-এ করা যায়?” bracket এক ধরনের হলে যায়: একটি counter যথেষ্ট, যা কখনো শূন্যের নিচে নামবে না এবং শেষে শূন্য হবে। তিন ধরনের হলে ক্রম মনে রাখতে হয়, তাই stack লাগবে।",
          },
        },
      ],
    },
  ],
  takeaways: [
    {
      en: "When the newest open item must be finished first, use a stack.",
      bn: "সবচেয়ে নতুন অসমাপ্ত জিনিসটি আগে শেষ করতে হলে stack ব্যবহার করুন।",
    },
    {
      en: "Counting brackets is not enough, because order matters.",
      bn: "শুধু bracket গুনলে হয় না, কারণ ক্রমটাই আসল।",
    },
    {
      en: "There are three ways to fail: a mismatch, nothing to close, and something left open.",
      bn: "ভুল হতে পারে তিনভাবে: জোড়া না মেলা, বন্ধ করার কিছু না থাকা, আর কিছু খোলা থেকে যাওয়া।",
    },
    {
      en: "Always check that the stack is empty at the end.",
      bn: "শেষে stack খালি কি না, তা অবশ্যই দেখুন।",
    },
  ],
  solution: {
    language: "cpp",
    code: `#include <iostream>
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

bool isValid(const std::string& s) {
    if (s.size() % 2 != 0) {
        return false;  // pairs always make an even length
    }

    std::stack<char> open;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            open.push(c);
            continue;
        }
        // A closing bracket must match the most recent open one.
        if (open.empty() || open.top() != openingFor(c)) {
            return false;
        }
        open.pop();
    }
    return open.empty();  // anything left was never closed
}

int main() {
    std::cout << std::boolalpha;
    std::cout << isValid("{[()]}") << "\\n";  // true
    std::cout << isValid("([)]") << "\\n";    // false
    std::cout << isValid("((") << "\\n";      // false
    return 0;
}
`,
    notes: [
      {
        en: "`open.empty()` is checked before `open.top()`. C++ evaluates `||` from left to right, so `top()` is never called on an empty stack.",
        bn: "`open.top()`-এর আগে `open.empty()` দেখা হয়। C++-এ `||` বাঁ থেকে ডানে চলে, তাই খালি stack-এ কখনো `top()` call হয় না।",
      },
      {
        en: "`openingFor` keeps the pairs in one place. Supporting a new bracket type means changing one function and one condition.",
        bn: "`openingFor` function-এ জোড়াগুলো এক জায়গায় আছে। নতুন ধরনের bracket যোগ করতে একটি function আর একটি শর্ত বদলালেই হয়।",
      },
      {
        en: "The last line covers the third kind of failure, brackets that were never closed.",
        bn: "শেষ লাইনটি তৃতীয় ধরনের ভুল ধরে, অর্থাৎ যে bracket কখনো বন্ধ হয়নি।",
      },
    ],
  },
};
