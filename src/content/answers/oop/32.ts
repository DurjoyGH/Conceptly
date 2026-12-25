import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

interface Moment {
  /** What the name `log` holds: a C++ object itself, or a reference to one. */
  log?: "object" | "reference";
  /** The state of the handle in each LogFile that still takes up memory. */
  files: string[];
  open: number;
}

function moment({ log, files, open }: Moment, marks: NamedMarks = {}): PanelInput[] {
  return [
    objects(
      {
        variables: [
          ...(log === "object" ? [{ name: "log", value: text("in scope", "scope-এ আছে") }] : []),
          ...(log === "reference" ? [{ name: "log", to: "file1" }] : []),
        ],
        objects: [
          { id: "os", type: text("Operating system", "Operating system"), fields: [{ name: "open files", value: String(open) }] },
          ...files.map((handle, index) => ({ id: `file${index + 1}`, type: "LogFile", fields: [{ name: "handle", value: handle }] })),
        ],
      },
      marks,
    ),
  ];
}

const lifetimes = trace(
  text("When does the file close, and when is the memory freed?", "File বন্ধ হয় কখন, memory ছাড়া হয় কখন?"),
  {
    active: text("Happens in this step", "এই ধাপে যা ঘটছে"),
    window: text("In use", "ব্যবহার হচ্ছে"),
    done: text("Closed on time", "সময়মতো বন্ধ"),
    muted: text("Unreachable or finished, memory not freed yet", "আর লাগবে না, তবে memory এখনও ছাড়া হয়নি"),
    warn: text("Still open, and nobody will close it", "এখনও খোলা, বন্ধ করার কেউ নেই"),
  },
  [
    {
      id: "scope",
      label: text("C++ scope", "C++-এর scope"),
      frames: [
        frame(
          text("The constructor opens the file", "Constructor file খুলল"),
          text(
            "`LogFile log;` reserves the memory, then runs the constructor. From this line on, the object owns an open file.",
            "`LogFile log;` আগে memory নিল, তারপর চালাল constructor। এই লাইন থেকেই object-টির হাতে একটি খোলা file।",
          ),
          moment({ log: "object", files: ["#3"], open: 1 }, { active: ["log", "file1", "os.open files"] }),
        ),
        frame(
          text("The block uses it", "Block-এর ভেতরে ব্যবহার"),
          text(
            "Lines are written. If one of them throws an exception, the next step happens all the same.",
            "একের পর এক লাইন লেখা হচ্ছে। মাঝপথে exception উঠলেও পরের ধাপটি ঠিকই ঘটবে।",
          ),
          moment({ log: "object", files: ["#3"], open: 1 }, { window: ["log", "file1"] }),
        ),
        frame(
          text("The closing brace runs the destructor", "শেষ ব্র্যাকেটে destructor চলল"),
          text(
            "You can point to the exact line in the source where this happens. The destructor closes the file.",
            "Code-এর ঠিক কোন লাইনে এটি ঘটে, আঙুল দিয়ে দেখিয়ে দেওয়া যায়। Destructor এসে file বন্ধ করল।",
          ),
          moment({ files: ["closed"], open: 0 }, { active: ["file1", "file1.handle"], done: ["os.open files"] }),
        ),
        frame(
          text("The memory goes right after it", "ঠিক তার পরেই memory"),
          text(
            "For a local object, cleanup and memory release happen at the same place in the code. Nothing is left over.",
            "Local object-এর বেলায় cleanup আর memory ছাড়া, দুটিই হয় code-এর একই জায়গায়। পেছনে কিছু পড়ে থাকে না।",
          ),
          moment({ files: [], open: 0 }, { done: ["os.open files"] }),
        ),
      ],
    },
    {
      id: "forgotten",
      label: text("GC, no close", "GC আছে, close নেই"),
      frames: [
        frame(
          text("A method opens a file", "একটি method file খুলল"),
          text(
            "The same class in a garbage-collected language. `log` holds a reference to the object.",
            "একই class, এবার garbage collection আছে এমন ভাষায়। `log`-এ আছে object-টির reference।",
          ),
          moment({ log: "reference", files: ["#3"], open: 1 }, { active: ["log", "file1", "os.open files"] }),
        ),
        frame(
          text("The method returns", "Method শেষ"),
          text(
            "The variable is gone and nothing can reach the object. But no code runs at this moment, so the file stays open.",
            "Variable নেই, object-টির কাছে পৌঁছানোরও আর উপায় নেই। কিন্তু এই মুহূর্তে কোনো code চলে না, তাই file খোলাই রইল।",
          ),
          moment({ files: ["#3"], open: 1 }, { muted: ["file1"], warn: ["os.open files"] }),
        ),
        frame(
          text("Two more calls", "আরও দুবার call"),
          text(
            "Each call leaves another open file. The objects are tiny, memory is nearly empty, so the collector has no reason to run.",
            "প্রতি call-এ আরেকটি করে file খোলা পড়ে থাকছে। Object-গুলো খুবই ছোট, memory প্রায় ফাঁকা, তাই collector-এর চলার কোনো কারণই নেই।",
          ),
          moment({ files: ["#3", "#4", "#5"], open: 3 }, { muted: ["file1", "file2", "file3"], warn: ["os.open files"] }),
        ),
        frame(
          text("The collector runs, some day", "একদিন collector চলল"),
          text(
            "It frees the memory of all three objects. A handle is only a number to it, so without extra code the files stay open.",
            "তিনটি object-এরই memory ছাড়া হলো। Handle তার চোখে স্রেফ একটি সংখ্যা, তাই আলাদা code না থাকলে file-গুলো খোলাই থাকে।",
          ),
          moment({ files: [], open: 3 }, { warn: ["os.open files"] }),
        ),
      ],
    },
    {
      id: "closed",
      label: text("GC with a closing block", "GC, সঙ্গে close করা block"),
      frames: [
        frame(
          text("try (var log = new LogFile())", "try (var log = new LogFile())"),
          text(
            "The object is created in the header of the block, which makes the block responsible for closing it.",
            "Object তৈরি হলো block-এর মাথায়। ফলে বন্ধ করার দায়িত্বও ওই block-এর।",
          ),
          moment({ log: "reference", files: ["#3"], open: 1 }, { active: ["log", "file1", "os.open files"] }),
        ),
        frame(
          text("The block ends: close() runs", "Block শেষ: close() চলল"),
          text(
            "The file is closed now, on a normal exit and on an exception. The object itself is still in memory, and that is fine.",
            "স্বাভাবিকভাবে শেষ হোক বা exception-এ, file এখনই বন্ধ। Object-টি memory-তে রয়ে গেছে, তাতে কোনো অসুবিধা নেই।",
          ),
          moment({ files: ["closed"], open: 0 }, { muted: ["file1"], done: ["os.open files"] }),
        ),
        frame(
          text("The memory is freed later", "Memory ছাড়া হলো পরে"),
          text(
            "Whenever the collector gets to it. The time does not matter any more, because only memory was waiting.",
            "Collector যখন সময় পাবে, তখন। কখন, তাতে আর কিছু যায় আসে না, কারণ অপেক্ষায় ছিল কেবল memory।",
          ),
          moment({ files: [], open: 0 }, { done: ["os.open files"] }),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "An object gets memory, its constructor puts it into a valid state, the program uses it, it is cleaned up, and its memory is released. In C++ the last two steps happen at a known point: when a local object goes out of scope, its destructor runs. So a file or connection closes on that line, even if an exception is thrown. With garbage collection, memory is reclaimed at some unknown time after the object becomes unreachable, and the collector watches memory, not open files. So in Java, C# or Python you close such resources yourself, using try-with-resources, `using` or `with`.",
    "Object প্রথমে memory পায়, constructor তাকে ব্যবহারযোগ্য অবস্থায় আনে, program তাকে কাজে লাগায়, শেষে cleanup হয় আর memory ছেড়ে দেওয়া হয়। C++-এ শেষ দুটি ধাপ ঘটে জানা একটি জায়গায়: local object scope ছাড়লেই তার destructor চলে। তাই exception উঠলেও file বা connection ঠিক ওই লাইনেই বন্ধ হয়। Garbage collection-এ object-এর নাগাল হারানোর পর কোনো এক সময় memory ফেরত যায়, কখন তা জানা নেই। তা ছাড়া collector নজর রাখে memory-র ওপর, খোলা file-এর ওপর নয়। তাই Java, C# বা Python-এ এসব resource নিজেকেই বন্ধ করতে হয়, try-with-resources, `using` বা `with` দিয়ে।",
  ),
  sections: [
    {
      id: "lifecycle",
      title: text("From first byte to last", "শুরু থেকে শেষ পর্যন্ত"),
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: text("Allocation", "Allocation"),
              text: text(
                "Memory is set aside, on the stack or on the heap. There is room for the fields, but no usable object yet.",
                "Stack বা heap-এ জায়গা নেওয়া হয়। Field রাখার জায়গা হলো, তবে ব্যবহার করার মতো object এখনও হয়নি।",
              ),
            },
            {
              title: text("Construction", "Construction"),
              text: text(
                "Constructors run, base class first, and make the object valid. If a constructor throws, the caller never receives an object.",
                "Constructor চলে, base class-এরটি আগে, আর object-টিকে সঠিক অবস্থায় আনে। Constructor exception দিলে caller কোনো object-ই পায় না।",
              ),
            },
            {
              title: text("Use", "ব্যবহার"),
              text: text(
                "Methods are called and references are passed around. The question to keep in mind is who owns the object.",
                "Method call হয়, reference এক জায়গা থেকে আরেক জায়গায় যায়। এ সময় খেয়াল রাখার প্রশ্ন একটিই: object-টির মালিক কে?",
              ),
            },
            {
              title: text("Cleanup", "Cleanup"),
              text: text(
                "The object gives back what it borrowed: files, connections, locks. In C++ this is the destructor's job. In other languages it is a method such as `close()`.",
                "ধার করা জিনিস object ফেরত দেয়: file, connection, lock। C++-এ কাজটি destructor-এর। অন্য ভাষায় `close()`-এর মতো কোনো method-এর।",
              ),
            },
            {
              title: text("Memory release", "Memory ছাড়া"),
              text: text(
                "The bytes can be used for something else. Either the program decides when, or a garbage collector does.",
                "ওই জায়গা এবার অন্য কাজে লাগতে পারে। কখন, সেটি ঠিক করে হয় program, নয়তো garbage collector।",
              ),
            },
          ],
        },
        {
          type: "text",
          text: text(
            "Most objects borrow nothing, so nobody notices step four. For an object that holds a file or a connection, steps four and five are two different events, and the difference in your question lies exactly between them.",
            "বেশির ভাগ object কিছুই ধার করে না, তাই চার নম্বর ধাপটি কারও চোখে পড়ে না। কিন্তু যার হাতে file বা connection আছে, তার বেলায় চার আর পাঁচ দুটি আলাদা ঘটনা। প্রশ্নে যে পার্থক্য জানতে চাওয়া হয়েছে, সেটি ঠিক এই দুইয়ের মাঝখানে।",
          ),
        },
        lifetimes,
      ],
    },
    {
      id: "in-code",
      title: text("The same job in two languages", "একই কাজ, দুই ভাষায়"),
      blocks: [
        {
          type: "code",
          language: "cpp",
          title: text("C++: the scope closes the file", "C++: file বন্ধ করে scope"),
          code: `void writeReport(const std::string& path, int total) {
    std::ofstream file(path); // the constructor opens the file
    if (!file) {
        throw std::runtime_error("Cannot open " + path);
    }
    file << "total," << total << '\\n';
} // the destructor closes it here, on return or on exception`,
        },
        {
          type: "text",
          text: text(
            "Tying a resource to the lifetime of an object is called **RAII**, for “resource acquisition is initialization”. It works for locks and connections too, and several objects are destroyed in reverse order of creation. It depends on the object having an owner. An object made with plain `new` lives until someone calls `delete`, so let a `std::unique_ptr` own it.",
            "Resource-কে এভাবে object-এর আয়ুর সঙ্গে বেঁধে দেওয়ার নাম **RAII**, পুরোটা “resource acquisition is initialization”। Lock আর connection-এও একই কৌশল চলে। কয়েকটি object থাকলে যেটি শেষে তৈরি, সেটিই আগে ধ্বংস হয়। তবে object-টির একজন মালিক থাকা চাই। শুধু `new` দিয়ে বানানো object বেঁচে থাকে কেউ `delete` না ডাকা পর্যন্ত, তাই মালিকানা দিন `std::unique_ptr`-কে।",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("Java: the block closes the file", "Java: file বন্ধ করে block"),
          code: `class Reports {
    static String leakyFirstLine(String path) throws IOException {
        var reader = new BufferedReader(new FileReader(path));
        return reader.readLine(); // the file is still open
    }

    static String firstLine(String path) throws IOException {
        try (var reader = new BufferedReader(new FileReader(path))) {
            return reader.readLine();
        } // closed here, on return or on exception
    }
}`,
        },
        {
          type: "text",
          text: text(
            "The leaky version passes every small test. Called in a loop with the system limit set to 256 open files, it failed after about 250 calls with “Too many open files”, while a 2 GB heap was almost empty. The second version ran 100,000 times without trouble. Leaked database connections behave the same way: with a pool of 10, the eleventh request waits for a connection that nobody returns.",
            "ছোটখাটো সব test-এ leaky version পাস করে যায়। কিন্তু system-এর সীমা ২৫৬টি খোলা file রেখে loop-এ চালালে সেটি প্রায় ২৫০ বার চলেই “Too many open files” দিয়ে থেমেছে, অথচ ২ GB heap তখন প্রায় ফাঁকা। দ্বিতীয় version ১,০০,০০০ বার চলেছে নির্বিঘ্নে। Database connection ফেরত না দিলেও একই দশা হয়। Pool-এ ১০টি connection থাকলে ১১ নম্বর request এমন একটির অপেক্ষায় বসে থাকে, যা কেউ ফেরত দেবে না।",
          ),
        },
      ],
    },
    {
      id: "compare",
      title: text("Side by side", "পাশাপাশি রেখে দেখা"),
      blocks: [
        {
          type: "table",
          caption: text("Two ways to end a life", "Object শেষ হওয়ার দুই ধরন"),
          headers: [text("Question", "প্রশ্ন"), text("Deterministic destruction", "Deterministic destruction"), text("Garbage collection", "Garbage collection")],
          rows: [
            [
              text("When?", "কখন?"),
              text("At a known line: end of scope, `delete`, last owner gone.", "জানা একটি লাইনে: scope-এর শেষে, `delete`-এ, বা শেষ মালিক সরে গেলে।"),
              text("Some time after the object becomes unreachable, or never.", "Object-এর নাগাল হারানোর পর কোনো এক সময়, কিংবা কখনও না।"),
            ],
            [
              text("File or connection", "File বা connection"),
              text("Closed by the destructor.", "Destructor-ই বন্ধ করে।"),
              text("You close it with a block made for that.", "সেজন্য বানানো block দিয়ে আপনি বন্ধ করেন।"),
            ],
            [
              text("What it saves you from", "কোন ভুল থেকে বাঁচায়"),
              text("Resources that stay open.", "Resource খোলা পড়ে থাকা।"),
              text("Using memory that was already freed.", "ছেড়ে দেওয়া memory আবার ব্যবহার করা।"),
            ],
            [
              text("Typical mistake", "চেনা ভুল"),
              text("A pointer or reference that outlives its object.", "Object শেষ, অথচ তার pointer বা reference তখনও হাতে।"),
              text("Assuming the collector will close the file.", "Collector-ই file বন্ধ করবে ভেবে বসে থাকা।"),
            ],
          ],
        },
        {
          type: "list",
          items: [
            text(
              "**Java**: `try (...)` for anything that is `AutoCloseable`.",
              "**Java**: `AutoCloseable` এমন সবকিছুর জন্য `try (...)`।",
            ),
            text("**C#**: `using` for anything that is `IDisposable`.", "**C#**: `IDisposable` হলে `using`।"),
            text(
              "**Python**: `with open(path) as file:`. The common interpreter, CPython, usually closes a forgotten file at once, because it counts references. The language does not promise that.",
              "**Python**: `with open(path) as file:`। বহুল ব্যবহৃত interpreter CPython reference গোনে, তাই ভুলে যাওয়া file সাধারণত সঙ্গে সঙ্গেই বন্ধ করে দেয়। তবে ভাষাটি নিজে সে নিশ্চয়তা দেয় না।",
            ),
            text(
              "**JavaScript, TypeScript**: `try` with `finally`, or the newer `using` declaration where it is supported.",
              "**JavaScript, TypeScript**: `try`-এর সঙ্গে `finally`, আর যেখানে চলে সেখানে নতুন `using` declaration।",
            ),
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("A finalizer is not a cleanup plan", "Finalizer-এর ভরসায় থাকবেন না"),
          text: text(
            "A finalizer is code the runtime may call before it reclaims an object. Java's specification does not say how soon it runs, and finalization is on its way out of the language. Some library classes, Java's file streams among them, do close a forgotten file after collection. Treat that as a safety net. And if your own class keeps a connection in a field, give your class a `close()` method too.",
            "Object-এর memory ফেরত নেওয়ার আগে runtime যে code ডাকতে পারে, সেটিই finalizer। কত তাড়াতাড়ি ডাকবে, Java-র specification তা বলে না, আর finalization ভাষা থেকে বাদ পড়তে যাচ্ছে। কিছু library class ভুলে যাওয়া file collection-এর পর বন্ধ করে ঠিকই, Java-র file stream-ও তাদের মধ্যে আছে। সেটিকে বাড়তি সুরক্ষা ভাবুন, ভরসা করবেন না। আর আপনার নিজের class যদি field-এ connection ধরে রাখে, তাহলে তাকেও একটি `close()` method দিন।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Cleaning up and freeing memory are two separate steps. Only the first one closes files.",
      "Cleanup আর memory ছাড়া দুটি আলাদা ধাপ। File বন্ধ হয় শুধু প্রথমটিতে।",
    ),
    text(
      "In C++, leaving the scope runs the destructor, also when an exception passes through.",
      "C++-এ scope ছাড়লেই destructor চলে, exception-এর কারণে বেরোলেও।",
    ),
    text(
      "A garbage collector reacts to memory use. It does not know that you are running out of file handles.",
      "Garbage collector সাড়া দেয় memory-র চাপে। File handle যে ফুরিয়ে আসছে, সে তা জানে না।",
    ),
    text(
      "Whoever opens a file or connection should close it in the same block.",
      "File বা connection যে block-এ খোলা, বন্ধও হোক সেই block-এই।",
    ),
  ],
  references: cite("cpp-raii", "java-try-resources", "jls-execution", "ms-using", "ms-gc", "py-datamodel"),
};
