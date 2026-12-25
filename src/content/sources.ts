import type { AnswerInput } from "@/domain/answer";

/**
 * Pages that were opened and read while the answers were written. Answers can
 * only cite an entry from this list, so a reference always has a real title
 * and address.
 */
const SOURCES = {
  "algs4-analysis": {
    title: "Analysis of Algorithms",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/14analysis/",
  },
  "algs4-bst": {
    title: "Binary Search Trees",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/32bst/",
  },
  "algs4-digraph": {
    title: "Directed Graphs",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/42digraph/",
  },
  "algs4-directed-topo": {
    title: "Topological.java",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/42digraph/Topological.java.html",
  },
  "algs4-graph": {
    title: "Undirected Graphs",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/41graph/",
  },
  "algs4-hash": {
    title: "Hash Tables",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/34hash/",
  },
  "algs4-mergesort": {
    title: "Mergesort",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/22mergesort/",
  },
  "algs4-pq": {
    title: "Priority Queues",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/24pq/",
  },
  "algs4-quicksort": {
    title: "Quicksort",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/23quicksort/",
  },
  "algs4-stacks-queues": {
    title: "Bags, Queues, and Stacks",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/13stacks/",
  },
  "algs4-symbol-tables": {
    title: "Elementary Symbol Tables",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/31elementary/",
  },
  "algs4-uf": {
    title: "Case Study: Union-Find",
    publisher: "Princeton Algorithms, 4th Edition",
    url: "https://algs4.cs.princeton.edu/15uf/",
  },
  "aws-sns-retries": {
    title: "Amazon SNS message delivery retries",
    publisher: "AWS Documentation",
    url: "https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html",
  },
  "berkeley-170-dc": {
    title: "Algorithms, Chapter 2: Divide-and-conquer algorithms",
    publisher: "UC Berkeley, Dasgupta, Papadimitriou & Vazirani",
    url: "https://people.eecs.berkeley.edu/~vazirani/algorithms/chap2.pdf",
  },
  "berkeley-170-dfs": {
    title: "Algorithms, Chapter 3: Decompositions of graphs",
    publisher: "UC Berkeley, Dasgupta, Papadimitriou & Vazirani",
    url: "https://people.eecs.berkeley.edu/~vazirani/algorithms/chap3.pdf",
  },
  "berkeley-170-dp": {
    title: "Algorithms, Chapter 6: Dynamic programming",
    publisher: "UC Berkeley, Dasgupta, Papadimitriou & Vazirani",
    url: "https://people.eecs.berkeley.edu/~vazirani/algorithms/chap6.pdf",
  },
  "berkeley-170-graphs": {
    title: "Algorithms, Chapter 4: Paths in graphs",
    publisher: "UC Berkeley, Dasgupta, Papadimitriou & Vazirani",
    url: "https://people.eecs.berkeley.edu/~vazirani/algorithms/chap4.pdf",
  },
  "berkeley-170-greedy": {
    title: "Algorithms, Chapter 5: Greedy algorithms",
    publisher: "UC Berkeley, Dasgupta, Papadimitriou & Vazirani",
    url: "https://people.eecs.berkeley.edu/~vazirani/algorithms/chap5.pdf",
  },
  "berkeley-61b-hashing": {
    title: "19. Hashing I",
    publisher: "UC Berkeley CS 61B",
    url: "https://cs61b-2.gitbook.io/cs61b-textbook/19.-hashing-i",
  },
  "chrome-memory": {
    title: "Fix memory problems",
    publisher: "Chrome for Developers",
    url: "https://developer.chrome.com/docs/devtools/memory-problems",
  },
  "cpalgo-bfs": {
    title: "Breadth First Search",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/graph/breadth-first-search.html",
  },
  "cpalgo-binary-search": {
    title: "Binary Search",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/num_methods/binary_search.html",
  },
  "cpalgo-bits": {
    title: "Bit manipulation",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/algebra/bit-manipulation.html",
  },
  "cpalgo-components": {
    title: "Finding Connected Components",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/graph/search-for-connected-components.html",
  },
  "cpalgo-dfs": {
    title: "Depth First Search",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/graph/depth-first-search.html",
  },
  "cpalgo-finding-cycle": {
    title: "Checking a graph for acyclicity and finding a cycle in O(M)",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/graph/finding-cycle.html",
  },
  "cpalgo-floyd": {
    title: "Tortoise and Hare Algorithm (Linked List cycle detection)",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/others/tortoise_and_hare.html",
  },
  "cpalgo-intro-dp": {
    title: "Introduction to Dynamic Programming",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/dynamic_programming/intro-to-dp.html",
  },
  "cpalgo-knapsack": {
    title: "Knapsack Problem",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/dynamic_programming/knapsack.html",
  },
  "cpalgo-lca": {
    title: "Lowest Common Ancestor - O(sqrt(N)) and O(log N) with O(N) preprocessing",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/graph/lca.html",
  },
  "cpalgo-stackqueue-min": {
    title: "Minimum Stack / Minimum Queue",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/data_structures/stack_queue_modification.html",
  },
  "cpalgo-submasks": {
    title: "Enumerating submasks of a bitmask",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/algebra/all-submasks.html",
  },
  "cpalgo-toposort": {
    title: "Topological Sorting",
    publisher: "CP-Algorithms",
    url: "https://cp-algorithms.com/graph/topological-sort.html",
  },
  "cpp-access": {
    title: "Access specifiers",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/language/access",
  },
  "cpp-core-guidelines": {
    title: "C++ Core Guidelines",
    publisher: "isocpp.github.io",
    url: "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines",
  },
  "cpp-derived": {
    title: "Derived classes",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/language/derived_class",
  },
  "cpp-exceptions": {
    title: "Exceptions",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/language/exceptions",
  },
  "cpp-faq-exceptions": {
    title: "C++ FAQ: Exceptions and Error Handling",
    publisher: "Standard C++ Foundation",
    url: "https://isocpp.org/wiki/faq/exceptions",
  },
  "cpp-faq-multiple": {
    title: "C++ FAQ: Multiple and Virtual Inheritance",
    publisher: "Standard C++ Foundation",
    url: "https://isocpp.org/wiki/faq/multiple-inheritance",
  },
  "cpp-faq-proper-inheritance": {
    title: "C++ FAQ: Inheritance, Proper Inheritance and Substitutability",
    publisher: "Standard C++ Foundation",
    url: "https://isocpp.org/wiki/faq/proper-inheritance",
  },
  "cpp-faq-virtual": {
    title: "C++ FAQ: Inheritance, What Your Mother Never Told You",
    publisher: "Standard C++ Foundation",
    url: "https://isocpp.org/wiki/faq/strange-inheritance",
  },
  "cpp-raii": {
    title: "RAII",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/language/raii",
  },
  "cpp-virtual": {
    title: "virtual function specifier",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/language/virtual",
  },
  "cppref-hash": {
    title: "std::hash",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/utility/hash",
  },
  "cppref-isalnum": {
    title: "std::isalnum",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/string/byte/isalnum",
  },
  "cppref-list": {
    title: "std::list",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/container/list",
  },
  "cppref-lower-bound": {
    title: "std::lower_bound",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/algorithm/lower_bound",
  },
  "cppref-merge": {
    title: "std::inplace_merge",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/algorithm/inplace_merge",
  },
  "cppref-midpoint": {
    title: "std::midpoint",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/numeric/midpoint",
  },
  "cppref-nth": {
    title: "std::nth_element",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/algorithm/nth_element",
  },
  "cppref-numeric-limits": {
    title: "std::numeric_limits",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/types/numeric_limits",
  },
  "cppref-pq": {
    title: "std::priority_queue",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/container/priority_queue",
  },
  "cppref-sort": {
    title: "std::sort",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/algorithm/sort",
  },
  "cppref-stable-sort": {
    title: "std::stable_sort",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/algorithm/stable_sort",
  },
  "cppref-unordered-map": {
    title: "std::unordered_map",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/container/unordered_map",
  },
  "cppref-vector-pushback": {
    title: "std::vector<T,Allocator>::push_back",
    publisher: "cppreference.com",
    url: "https://en.cppreference.com/cpp/container/vector/push_back",
  },
  "cs-spec-classes": {
    title: "Classes (C# language specification)",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/classes",
  },
  "cs-spec-interfaces": {
    title: "Interfaces (C# language specification)",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/interfaces",
  },
  "cs-visualgo": {
    title: "Binary Search Tree, AVL Tree",
    publisher: "VisuAlgo",
    url: "https://visualgo.net/en/bst",
  },
  "demeter-neu": {
    title: "Law of Demeter: Principle of Least Knowledge",
    publisher: "Karl Lieberherr, Northeastern University",
    url: "https://www.khoury.northeastern.edu/home/lieber/LoD.html",
  },
  "erickson-amortized": {
    title: "Algorithms lecture notes: Amortized Analysis",
    publisher: "University of Illinois, Jeff Erickson",
    url: "https://jeffe.cs.illinois.edu/teaching/algorithms/notes/09-amortize.pdf",
  },
  "erickson-dfs": {
    title: "Algorithms, Chapter 6: Depth-First Search",
    publisher: "University of Illinois, Jeff Erickson",
    url: "https://jeffe.cs.illinois.edu/teaching/algorithms/book/06-dfs.pdf",
  },
  "erickson-dp": {
    title: "Algorithms, Chapter 3: Dynamic Programming",
    publisher: "University of Illinois, Jeff Erickson",
    url: "https://jeffe.cs.illinois.edu/teaching/algorithms/book/03-dynprog.pdf",
  },
  "erickson-graphs": {
    title: "Algorithms, Chapter 5: Basic Graph Algorithms",
    publisher: "University of Illinois, Jeff Erickson",
    url: "https://jeffe.cs.illinois.edu/teaching/algorithms/book/05-graphs.pdf",
  },
  "erickson-greedy": {
    title: "Algorithms, Chapter 4: Greedy Algorithms",
    publisher: "University of Illinois, Jeff Erickson",
    url: "https://jeffe.cs.illinois.edu/teaching/algorithms/book/04-greedy.pdf",
  },
  "erickson-recursion": {
    title: "Algorithms, Chapter 1: Recursion",
    publisher: "University of Illinois, Jeff Erickson",
    url: "https://jeffe.cs.illinois.edu/teaching/algorithms/book/01-recursion.pdf",
  },
  "fcc-di": {
    title: "A quick intro to Dependency Injection: what it is, and when to use it",
    publisher: "freeCodeCamp",
    url: "https://www.freecodecamp.org/news/a-quick-intro-to-dependency-injection-what-it-is-and-when-to-use-it-7578c84fa88f/",
  },
  "fcc-patterns": {
    title: "The 3 Types of Design Patterns All Developers Should Know (with code examples of each)",
    publisher: "freeCodeCamp",
    url: "https://www.freecodecamp.org/news/the-basic-design-patterns-all-developers-need-to-know/",
  },
  "fcc-solid": {
    title: "The SOLID Principles of Object-Oriented Programming Explained in Plain English",
    publisher: "freeCodeCamp",
    url: "https://www.freecodecamp.org/news/solid-principles-explained-in-plain-english/",
  },
  "fcm-errors": {
    title: "FCM Error Codes",
    publisher: "Firebase Documentation",
    url: "https://firebase.google.com/docs/cloud-messaging/error-codes",
  },
  "fowler-aliasing": {
    title: "Aliasing Bug",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/AliasingBug.html",
  },
  "fowler-anemic": {
    title: "Anemic Domain Model",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/AnemicDomainModel.html",
  },
  "fowler-branch-abstraction": {
    title: "Branch By Abstraction",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/BranchByAbstraction.html",
  },
  "fowler-constructor-init": {
    title: "Constructor Initialization",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/ConstructorInitialization.html",
  },
  "fowler-coupling": {
    title: "Reducing Coupling",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/ieeeSoftware/coupling.pdf",
  },
  "fowler-ddd-aggregate": {
    title: "DDD Aggregate",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/DDD_Aggregate.html",
  },
  "fowler-designed-inheritance": {
    title: "Designed Inheritance",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/DesignedInheritance.html",
  },
  "fowler-di": {
    title: "Inversion of Control Containers and the Dependency Injection pattern",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/articles/injection.html",
  },
  "fowler-dip-wild": {
    title: "DIP in the Wild",
    publisher: "Brett L. Schuchert, martinfowler.com",
    url: "https://martinfowler.com/articles/dipInTheWild.html",
  },
  "fowler-feature-toggles": {
    title: "Feature Toggles (aka Feature Flags)",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/articles/feature-toggles.html",
  },
  "fowler-gateway": {
    title: "Gateway",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/articles/gateway-pattern.html",
  },
  "fowler-getter": {
    title: "Getter Eradicator",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/GetterEradicator.html",
  },
  "fowler-legacy-seam": {
    title: "Legacy Seam",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/LegacySeam.html",
  },
  "fowler-mocks": {
    title: "Mocks Aren't Stubs",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/articles/mocksArentStubs.html",
  },
  "fowler-money": {
    title: "Money",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/eaaCatalog/money.html",
  },
  "fowler-notification": {
    title: "Replacing Throwing Exceptions with Notification in Validations",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/articles/replaceThrowWithNotification.html",
  },
  "fowler-role-interface": {
    title: "Role Interface",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/RoleInterface.html",
  },
  "fowler-tell-dont-ask": {
    title: "Tell Dont Ask",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/TellDontAsk.html",
  },
  "fowler-value-object": {
    title: "Value Object",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/ValueObject.html",
  },
  "fowler-yagni": {
    title: "Yagni",
    publisher: "martinfowler.com",
    url: "https://martinfowler.com/bliki/Yagni.html",
  },
  "gfg-3sum": {
    title: "3 Sum - Find All Triplets with Zero Sum",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/find-triplets-array-whose-sum-equal-zero/",
  },
  "gfg-abstraction-encapsulation": {
    title: "Difference between Abstraction and Encapsulation in Java with Examples",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/java/difference-between-abstraction-and-encapsulation-in-java-with-examples/",
  },
  "gfg-anagram": {
    title: "Check if two Strings are Anagrams of each other",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/check-whether-two-strings-are-anagram-of-each-other/",
  },
  "gfg-anagram-group": {
    title: "Group Anagrams Together",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/given-a-sequence-of-words-print-all-anagrams-together/",
  },
  "gfg-array-vs-ll": {
    title: "Linked List vs Array",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/linked-list-vs-array/",
  },
  "gfg-association": {
    title: "Association, Composition and Aggregation in Java",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/java/association-composition-aggregation-java/",
  },
  "gfg-bfs-dfs": {
    title: "Difference between BFS and DFS",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/difference-between-bfs-and-dfs/",
  },
  "gfg-coin": {
    title: "Coin Change - Minimum Coins to Make Sum",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/find-minimum-number-of-coins-that-make-a-change/",
  },
  "gfg-collisions": {
    title: "Separate Chaining Collision Handling Technique in Hashing",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/separate-chaining-collision-handling-technique-in-hashing/",
  },
  "gfg-coupling": {
    title: "Coupling and Cohesion - Software Engineering",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/software-engineering/software-engineering-coupling-and-cohesion/",
  },
  "gfg-daily-span": {
    title: "Stock Span Problem",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/the-stock-span-problem/",
  },
  "gfg-detect-loop": {
    title: "Find First Node of Loop in Linked List",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/find-first-node-of-loop-in-a-linked-list/",
  },
  "gfg-first-last": {
    title: "First and Last Occurrences in Sorted",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/find-first-and-last-positions-of-an-element-in-a-sorted-array/",
  },
  "gfg-first-unique": {
    title: "First non-repeating character of given string",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/given-a-string-find-its-first-non-repeating-character/",
  },
  "gfg-intervals-remove": {
    title: "Non-Overlapping Intervals",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/minimum-removals-required-to-make-ranges-non-overlapping/",
  },
  "gfg-islands": {
    title: "Number of Islands",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/find-the-number-of-islands-using-dfs/",
  },
  "gfg-lca": {
    title: "Lowest Common Ancestor in a Binary Tree",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/lowest-common-ancestor-binary-tree-set-1/",
  },
  "gfg-level-order": {
    title: "Level Order Traversal (Breadth First Search) of Binary Tree",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/level-order-tree-traversal/",
  },
  "gfg-longest-unique": {
    title: "Longest Substring Without Repeating Characters",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/length-of-the-longest-substring-without-repeating-characters/",
  },
  "gfg-lru": {
    title: "Introduction to LRU Cache",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/system-design/lru-cache-implementation/",
  },
  "gfg-merge-intervals": {
    title: "Overlapping Intervals",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/merging-intervals/",
  },
  "gfg-merge-k": {
    title: "Merge Sorted Arrays",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/merge-k-sorted-arrays/",
  },
  "gfg-min-subarray": {
    title: "Smallest subarray with sum greater than a given value",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/minimum-length-subarray-sum-greater-given-value/",
  },
  "gfg-min-window": {
    title: "Smallest window in a String containing all characters of other String",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/find-the-smallest-window-in-a-string-containing-all-characters-of-another-string/",
  },
  "gfg-minstack": {
    title: "Stack with Minimum",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/design-a-stack-that-supports-getmin-in-o1-time-and-o1-extra-space/",
  },
  "gfg-missing-single": {
    title: "Find the only single appearing among doubles",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/find-element-appears-array-every-element-appears-twice/",
  },
  "gfg-next-greater": {
    title: "Next Greater Element in Array",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/next-greater-element/",
  },
  "gfg-overloading-overriding": {
    title: "Overloading vs Overriding in Java",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/java/difference-between-method-overloading-and-method-overriding-in-java/",
  },
  "gfg-palindrome": {
    title: "Sentence Palindrome",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/sentence-palindrome-palindrome-removing-spaces-dots-etc/",
  },
  "gfg-parking": {
    title: "Designing a Parking Lot using Object-Oriented Principles",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/system-design/design-parking-lot-using-object-oriented-principles/",
  },
  "gfg-pop-vs-oop": {
    title: "Differences between Procedural and Object Oriented Programming",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/software-engineering/differences-between-procedural-and-object-oriented-programming/",
  },
  "gfg-product": {
    title: "Product of Array Except Self",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/a-product-array-puzzle/",
  },
  "gfg-reverse-ll": {
    title: "Reverse a Linked List",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/reverse-a-linked-list/",
  },
  "gfg-rotated": {
    title: "Search in Rotated Sorted Array",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/search-an-element-in-a-sorted-and-pivoted-array/",
  },
  "gfg-rotten": {
    title: "Rotten Oranges - Minimum Time to Rot All",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/minimum-time-required-so-that-all-oranges-become-rotten/",
  },
  "gfg-stack-queue": {
    title: "Difference Between Stack and Queue Data Structures",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/difference-between-stack-and-queue-data-structures/",
  },
  "gfg-stock": {
    title: "Stock Buy and Sell - Max one Transaction Allowed",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/best-time-to-buy-and-sell-stock/",
  },
  "gfg-subsets": {
    title: "Subsets of a given Array",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/backtracking-to-find-all-subsets/",
  },
  "gfg-tail-recursion": {
    title: "Tail Recursion",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/tail-recursion/",
  },
  "gfg-topk": {
    title: "Top K Frequent in an Array",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/find-k-numbers-occurrences-given-array/",
  },
  "gfg-toposort": {
    title: "Topological Sorting using BFS - Kahn's Algorithm",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/topological-sorting-indegree-based-solution/",
  },
  "gfg-tree-height": {
    title: "Maximum Depth or Height of a Binary Tree",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/find-the-maximum-depth-or-height-of-a-tree/",
  },
  "gfg-two-sum": {
    title: "Two Sum - Pair with given Sum",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/check-if-pair-with-given-sum-exists-in-array/",
  },
  "gfg-valid-paren": {
    title: "Valid Parentheses in an Expression",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/check-for-balanced-parentheses-in-an-expression/",
  },
  "gfg-validate-bst": {
    title: "Check if a Binary Tree is BST or not",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/a-program-to-check-if-a-binary-tree-is-bst-or-not/",
  },
  "gfg-wordbreak": {
    title: "Word Break",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/word-break-problem-dp-32/",
  },
  "google-binsearch-bug": {
    title: "Nearly All Binary Searches and Mergesorts are Broken",
    publisher: "Google Research",
    url: "https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/",
  },
  "google-java-style": {
    title: "Google Java Style Guide",
    publisher: "Google Style Guides",
    url: "https://google.github.io/styleguide/javaguide.html",
  },
  "google-new-operator": {
    title: "How to Think About the \"new\" Operator with Respect to Unit Testing",
    publisher: "Google Testing Blog",
    url: "https://testing.googleblog.com/2008/07/how-to-think-about-new-operator-with.html",
  },
  "google-singleton-root": {
    title: "Root Cause of Singletons",
    publisher: "Google Testing Blog",
    url: "https://testing.googleblog.com/2008/08/root-cause-of-singletons.html",
  },
  "hackerrank-warmup": {
    title: "Balanced Brackets",
    publisher: "HackerRank",
    url: "https://www.hackerrank.com/challenges/balanced-brackets/problem",
  },
  "interviewbit-ds": {
    title: "Programming",
    publisher: "InterviewBit",
    url: "https://www.interviewbit.com/courses/programming/",
  },
  "introcs-recursion": {
    title: "Recursion",
    publisher: "Princeton Introduction to CS",
    url: "https://introcs.cs.princeton.edu/java/23recursion/",
  },
  "java-abstract": {
    title: "Abstract Methods and Classes",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html",
  },
  "java-access": {
    title: "Controlling Access to Members of a Class",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html",
  },
  "java-clock": {
    title: "Clock",
    publisher: "Oracle, Java SE 21",
    url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Clock.html",
  },
  "java-default-methods": {
    title: "Default Methods",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html",
  },
  "java-exceptions-advantages": {
    title: "Advantages of Exceptions",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/essential/exceptions/advantages.html",
  },
  "java-final": {
    title: "Writing Final Classes and Methods",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/IandI/final.html",
  },
  "java-hiding": {
    title: "Hiding Fields",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/IandI/hidevariables.html",
  },
  "java-immutable": {
    title: "A Strategy for Defining Immutable Objects",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html",
  },
  "java-immutable-benefits": {
    title: "Immutable Objects",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/essential/concurrency/immutable.html",
  },
  "java-interference": {
    title: "Thread Interference",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/essential/concurrency/interfere.html",
  },
  "java-list": {
    title: "List",
    publisher: "Oracle, Java SE 21",
    url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html",
  },
  "java-memleaks": {
    title: "Troubleshoot Memory Leaks",
    publisher: "Oracle, Java SE 21",
    url: "https://docs.oracle.com/en/java/javase/21/troubleshoot/troubleshooting-memory-leaks.html",
  },
  "java-multiple-inheritance": {
    title: "Multiple Inheritance of State, Implementation, and Type",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/IandI/multipleinheritance.html",
  },
  "java-object": {
    title: "What Is an Object?",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/concepts/object.html",
  },
  "java-object-class": {
    title: "Object",
    publisher: "Oracle, Java SE 21",
    url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html",
  },
  "java-overloading": {
    title: "Defining Methods",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html",
  },
  "java-override": {
    title: "Overriding and Hiding Methods",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/IandI/override.html",
  },
  "java-polymorphism": {
    title: "Polymorphism",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/IandI/polymorphism.html",
  },
  "java-static": {
    title: "Understanding Class Members",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/javaOO/classvars.html",
  },
  "java-subclasses": {
    title: "Inheritance",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html",
  },
  "java-try-resources": {
    title: "The try-with-resources Statement",
    publisher: "Oracle, The Java Tutorials",
    url: "https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html",
  },
  "jep-513": {
    title: "JEP 513: Flexible Constructor Bodies",
    publisher: "OpenJDK",
    url: "https://openjdk.org/jeps/513",
  },
  "jls-execution": {
    title: "Chapter 12. Execution",
    publisher: "Oracle, Java Language Specification",
    url: "https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html",
  },
  "jls-methods": {
    title: "Chapter 8. Classes",
    publisher: "Oracle, Java Language Specification",
    url: "https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html",
  },
  "martin-ocp": {
    title: "The Open Closed Principle",
    publisher: "Robert C. Martin, The Clean Code Blog",
    url: "https://blog.cleancoder.com/uncle-bob/2014/05/12/TheOpenClosedPrinciple.html",
  },
  "martin-solid": {
    title: "Solid Relevance",
    publisher: "Robert C. Martin, The Clean Code Blog",
    url: "https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html",
  },
  "martin-srp": {
    title: "The Single Responsibility Principle",
    publisher: "Robert C. Martin, The Clean Code Blog",
    url: "https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html",
  },
  "mdn-abort": {
    title: "EventTarget: addEventListener() method",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener",
  },
  "mdn-deep": {
    title: "Deep copy",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Glossary/Deep_copy",
  },
  "mdn-freeze": {
    title: "Object.freeze()",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze",
  },
  "mdn-map": {
    title: "Map",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map",
  },
  "mdn-oop": {
    title: "Object-oriented programming",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Advanced_JavaScript_objects/Object-oriented_programming",
  },
  "mdn-shallow": {
    title: "Shallow copy",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Glossary/Shallow_copy",
  },
  "mdn-structuredclone": {
    title: "Window: structuredClone() method",
    publisher: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone",
  },
  "metz-wrong-abstraction": {
    title: "The Wrong Abstraction",
    publisher: "Sandi Metz",
    url: "https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction",
  },
  "mit-6046-amortization": {
    title: "6.046J Lecture 5: Amortization: Amortized Analysis",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/resources/lecture-5-amortization-amortized-analysis/",
  },
  "mit-6046-lec1-intervals": {
    title: "6.046J Lecture 1: Overview, Interval Scheduling",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/resources/lecture-1-course-overview-interval-scheduling/",
  },
  "mit-lec1-alg-thinking": {
    title: "6.006 Lecture 1: Introduction",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec1/",
  },
  "mit-lec10-dfs": {
    title: "6.006 Lecture 10: Depth-First Search",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec10/",
  },
  "mit-lec15-dp1": {
    title: "6.006 Lecture 15: Recursive Algorithms",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec15/",
  },
  "mit-lec18-dp4": {
    title: "6.006 Lecture 18: Pseudopolynomial",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec18/",
  },
  "mit-lec2-ds": {
    title: "6.006 Lecture 2: Data Structures",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec2/",
  },
  "mit-lec3-sorting": {
    title: "6.006 Lecture 3: Sorting",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec3/",
  },
  "mit-lec4-hashing": {
    title: "6.006 Lecture 4: Hashing",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec4/",
  },
  "mit-lec6-bintrees": {
    title: "6.006 Lecture 6: Binary Trees, Part 1",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec6/",
  },
  "mit-lec8-heaps": {
    title: "6.006 Lecture 8: Binary Heaps",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec8/",
  },
  "mit-lec9-bfs": {
    title: "6.006 Lecture 9: Breadth-First Search",
    publisher: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/mit6_006s20_lec9/",
  },
  "ms-abstraction": {
    title: "Abstractions (Abstract Types and Interfaces) (Framework Design Guidelines)",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/abstractions-abstract-types-and-interfaces",
  },
  "ms-access-modifiers": {
    title: "Access Modifiers",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/access-modifiers",
  },
  "ms-anti-corruption": {
    title: "Anti-Corruption Layer Pattern",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/anti-corruption-layer",
  },
  "ms-architectural-principles": {
    title: "Architectural principles",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles",
  },
  "ms-ca2214": {
    title: "CA2214: Do not call overridable methods in constructors",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca2214",
  },
  "ms-constructor-design": {
    title: "Constructor Design (Framework Design Guidelines)",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/constructor",
  },
  "ms-ddd-domain-model": {
    title: "Implementing a microservice domain model with .NET",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/net-core-microservice-domain-model",
  },
  "ms-ddd-validations": {
    title: "Designing validations in the domain model layer",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/domain-model-layer-validations",
  },
  "ms-delegates": {
    title: "Using Delegates",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/delegates/using-delegates",
  },
  "ms-dependency-injection": {
    title: "Dependency injection",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/overview",
  },
  "ms-di-guidelines": {
    title: "Dependency injection guidelines",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines",
  },
  "ms-dynamic": {
    title: "Using type dynamic",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/advanced-topics/interop/using-type-dynamic",
  },
  "ms-exception-throwing": {
    title: "Exception Throwing (Framework Design Guidelines)",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/exception-throwing",
  },
  "ms-exceptions": {
    title: "Best practices for exceptions",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions",
  },
  "ms-gc": {
    title: "Fundamentals of garbage collection",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/fundamentals",
  },
  "ms-inheritance": {
    title: "Object-oriented programming - inheritance",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/inheritance",
  },
  "ms-interface": {
    title: "interface keyword (C# reference)",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/interface",
  },
  "ms-memory-leak": {
    title: "Debug a memory leak tutorial",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/core/diagnostics/debug-memory-leak",
  },
  "ms-objects": {
    title: "Objects - create instances of types",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/objects",
  },
  "ms-observer": {
    title: "Observer design pattern",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/standard/events/observer-design-pattern",
  },
  "ms-options": {
    title: "Options pattern",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/core/extensions/options",
  },
  "ms-override-new": {
    title: "Knowing When to Use Override and New Keywords",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/knowing-when-to-use-override-and-new-keywords",
  },
  "ms-polymorphism": {
    title: "Polymorphism",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/polymorphism",
  },
  "ms-retry": {
    title: "Retry Pattern",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/retry",
  },
  "ms-stack": {
    title: "/STACK (Stack allocations)",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/cpp/build/reference/stack-stack-allocations",
  },
  "ms-static": {
    title: "Static Classes and Static Class Members",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/static-classes-and-static-class-members",
  },
  "ms-strangler": {
    title: "Strangler Fig Pattern",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig",
  },
  "ms-unit-testing": {
    title: "Best practices for writing unit tests",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-best-practices",
  },
  "ms-using": {
    title: "using statement - ensure the correct use of disposable objects",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/using",
  },
  "ms-value-equality": {
    title: "C# Equality comparisons",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/expressions/equality#implement-equality-yourself-when-a-type-cant-be-a-record",
  },
  "ms-weak-events": {
    title: "Weak event patterns",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/dotnet/desktop/wpf/events/weak-event-patterns",
  },
  "nist-bigo": {
    title: "big-O notation",
    publisher: "NIST Dictionary of Algorithms and Data Structures",
    url: "https://xlinux.nist.gov/dads/HTML/bigOnotation.html",
  },
  "nist-stable": {
    title: "stable",
    publisher: "NIST Dictionary of Algorithms and Data Structures",
    url: "https://xlinux.nist.gov/dads/HTML/stable.html",
  },
  "ods-arraystack": {
    title: "2.1 ArrayStack: Fast Stack Operations Using an Array",
    publisher: "Open Data Structures",
    url: "https://opendatastructures.org/ods-java/2_1_ArrayStack_Fast_Stack_O.html",
  },
  "ods-dllist": {
    title: "3.2 DLList: A Doubly-Linked List",
    publisher: "Open Data Structures",
    url: "https://opendatastructures.org/ods-java/3_2_DLList_Doubly_Linked_Li.html",
  },
  "ods-hashing": {
    title: "5.1 ChainedHashTable: Hashing with Chaining",
    publisher: "Open Data Structures",
    url: "https://opendatastructures.org/ods-java/5_1_ChainedHashTable_Hashin.html",
  },
  "oracle-collections-hash": {
    title: "HashMap",
    publisher: "Oracle, Java SE 21",
    url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html",
  },
  "oracle-optional": {
    title: "Optional",
    publisher: "Oracle, Java SE 21",
    url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html",
  },
  "paypal-amount": {
    title: "Currency codes",
    publisher: "PayPal Developer",
    url: "https://developer.paypal.com/api/codes/currency",
  },
  "paypal-orders-spec": {
    title: "Orders API specification (OpenAPI)",
    publisher: "PayPal",
    url: "https://github.com/paypal/paypal-rest-api-specifications/blob/main/openapi/checkout_orders_v2.json",
  },
  "py-bisect": {
    title: "bisect — Array bisection algorithm",
    publisher: "Python documentation",
    url: "https://docs.python.org/3/library/bisect.html",
  },
  "py-classes": {
    title: "9. Classes",
    publisher: "Python documentation",
    url: "https://docs.python.org/3/tutorial/classes.html",
  },
  "py-copy": {
    title: "copy — Shallow and deep copy operations",
    publisher: "Python documentation",
    url: "https://docs.python.org/3/library/copy.html",
  },
  "py-datamodel": {
    title: "3. Data model",
    publisher: "Python documentation",
    url: "https://docs.python.org/3/reference/datamodel.html",
  },
  "py-heapq": {
    title: "heapq — Heap queue algorithm",
    publisher: "Python documentation",
    url: "https://docs.python.org/3/library/heapq.html",
  },
  "py-sorting": {
    title: "Sorting techniques",
    publisher: "Python documentation",
    url: "https://docs.python.org/3/howto/sorting.html",
  },
  "rg-adapter": {
    title: "Adapter",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/adapter",
  },
  "rg-bridge": {
    title: "Bridge",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/bridge",
  },
  "rg-classification": {
    title: "Classification of patterns",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/classification",
  },
  "rg-decorator": {
    title: "Decorator",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/decorator",
  },
  "rg-duplicate": {
    title: "Duplicate Code",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/smells/duplicate-code",
  },
  "rg-extract-class": {
    title: "Extract Class",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/extract-class",
  },
  "rg-facade": {
    title: "Facade",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/facade",
  },
  "rg-factory-comparison": {
    title: "Factory Comparison",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/factory-comparison",
  },
  "rg-factory-method": {
    title: "Factory Method",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/factory-method",
  },
  "rg-message-chains": {
    title: "Message Chains",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/smells/message-chains",
  },
  "rg-observer": {
    title: "Observer",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/observer",
  },
  "rg-patterns": {
    title: "What's a design pattern?",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/what-is-pattern",
  },
  "rg-replace-conditional": {
    title: "Replace Conditional with Polymorphism",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/replace-conditional-with-polymorphism",
  },
  "rg-replace-inheritance": {
    title: "Replace Inheritance with Delegation",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/replace-inheritance-with-delegation",
  },
  "rg-singleton": {
    title: "Singleton",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/singleton",
  },
  "rg-state": {
    title: "State",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/state",
  },
  "rg-strategy": {
    title: "Strategy",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/design-patterns/strategy",
  },
  "sdp-parking": {
    title: "Design a parking lot",
    publisher: "System Design Primer",
    url: "https://github.com/donnemartin/system-design-primer/blob/master/solutions/object_oriented_design/parking_lot/parking_lot.ipynb",
  },
  "sm-shotgun": {
    title: "Shotgun Surgery",
    publisher: "Refactoring.Guru",
    url: "https://refactoring.guru/smells/shotgun-surgery",
  },
  "stanford-161-greedy": {
    title: "CS161 Lecture 13: Greedy Algorithms",
    publisher: "Stanford CS161",
    url: "https://web.stanford.edu/class/archive/cs/cs161/cs161.1138/lectures/13/Small13.pdf",
  },
  "stripe-errors": {
    title: "Error handling",
    publisher: "Stripe Documentation",
    url: "https://docs.stripe.com/error-handling",
  },
  "stripe-zero-decimal": {
    title: "Supported currencies",
    publisher: "Stripe Documentation",
    url: "https://docs.stripe.com/currencies",
  },
  "tih-array": {
    title: "Array cheatsheet for coding interviews",
    publisher: "Tech Interview Handbook",
    url: "https://www.techinterviewhandbook.org/algorithms/array/",
  },
  "tih-dp": {
    title: "Dynamic programming cheatsheet for coding interviews",
    publisher: "Tech Interview Handbook",
    url: "https://www.techinterviewhandbook.org/algorithms/dynamic-programming/",
  },
  "tih-graph": {
    title: "Graph cheatsheet for coding interviews",
    publisher: "Tech Interview Handbook",
    url: "https://www.techinterviewhandbook.org/algorithms/graph/",
  },
  "tih-hash": {
    title: "Hash table cheatsheet for coding interviews",
    publisher: "Tech Interview Handbook",
    url: "https://www.techinterviewhandbook.org/algorithms/hash-table/",
  },
  "tih-heap": {
    title: "Heap cheatsheet for coding interviews",
    publisher: "Tech Interview Handbook",
    url: "https://www.techinterviewhandbook.org/algorithms/heap/",
  },
  "tih-interval": {
    title: "Interval cheatsheet for coding interviews",
    publisher: "Tech Interview Handbook",
    url: "https://www.techinterviewhandbook.org/algorithms/interval/",
  },
  "tih-ll": {
    title: "Linked list cheatsheet for coding interviews",
    publisher: "Tech Interview Handbook",
    url: "https://www.techinterviewhandbook.org/algorithms/linked-list/",
  },
  "tih-recursion": {
    title: "Recursion cheatsheet for coding interviews",
    publisher: "Tech Interview Handbook",
    url: "https://www.techinterviewhandbook.org/algorithms/recursion/",
  },
  "tih-sorting": {
    title: "Sorting and searching cheatsheet for coding interviews",
    publisher: "Tech Interview Handbook",
    url: "https://www.techinterviewhandbook.org/algorithms/sorting-searching/",
  },
  "tih-string": {
    title: "String cheatsheet for coding interviews",
    publisher: "Tech Interview Handbook",
    url: "https://www.techinterviewhandbook.org/algorithms/string/",
  },
  "tih-tree": {
    title: "Tree cheatsheet for coding interviews",
    publisher: "Tech Interview Handbook",
    url: "https://www.techinterviewhandbook.org/algorithms/tree/",
  },
  "ts-classes": {
    title: "Classes",
    publisher: "TypeScript Handbook",
    url: "https://www.typescriptlang.org/docs/handbook/2/classes.html",
  },
  "ts-narrowing": {
    title: "Narrowing",
    publisher: "TypeScript Handbook",
    url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html",
  },
  "tw-composition": {
    title: "Composition vs. Inheritance: How to Choose?",
    publisher: "Thoughtworks",
    url: "https://www.thoughtworks.com/insights/blog/composition-vs-inheritance-how-choose",
  },
  "twilio-sms-limit": {
    title: "How long can a message be?",
    publisher: "Twilio Docs",
    url: "https://www.twilio.com/docs/glossary/what-sms-character-limit",
  },
  "unicode-normalization": {
    title: "UAX #15: Unicode Normalization Forms",
    publisher: "Unicode Consortium",
    url: "https://unicode.org/reports/tr15/",
  },
  "unicode-segmentation": {
    title: "UAX #29: Unicode Text Segmentation",
    publisher: "Unicode Consortium",
    url: "https://unicode.org/reports/tr29/",
  },
  "usaco-coins": {
    title: "Knapsack DP",
    publisher: "USACO Guide",
    url: "https://usaco.guide/gold/knapsack",
  },
  "usaco-floodfill": {
    title: "Flood Fill",
    publisher: "USACO Guide",
    url: "https://usaco.guide/silver/flood-fill",
  },
  "usaco-prefix": {
    title: "Introduction to Prefix Sums",
    publisher: "USACO Guide",
    url: "https://usaco.guide/silver/prefix-sums",
  },
  "usaco-sliding": {
    title: "Sliding Window",
    publisher: "USACO Guide",
    url: "https://usaco.guide/gold/sliding-window",
  },
  "usaco-timecomp": {
    title: "Time Complexity",
    publisher: "USACO Guide",
    url: "https://usaco.guide/bronze/time-comp",
  },
  "usaco-twopointers": {
    title: "Two Pointers",
    publisher: "USACO Guide",
    url: "https://usaco.guide/silver/two-pointers",
  },
  "vp-aggregation": {
    title: "UML Association vs Aggregation vs Composition",
    publisher: "Visual Paradigm",
    url: "https://www.visual-paradigm.com/guide/uml-unified-modeling-language/uml-aggregation-vs-composition/",
  },
  "wiki-activity": {
    title: "Interval scheduling",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Interval_scheduling",
  },
  "wiki-boundary": {
    title: "Boundary-value analysis",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Boundary-value_analysis",
  },
  "wiki-circle-ellipse": {
    title: "Circle–ellipse problem",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Circle%E2%80%93ellipse_problem",
  },
  "wiki-class-diagram": {
    title: "Class diagram",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Class_diagram",
  },
  "wiki-cohesion": {
    title: "Cohesion (computer science)",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Cohesion_(computer_science)",
  },
  "wiki-coin": {
    title: "Change-making problem",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Change-making_problem",
  },
  "wiki-composition": {
    title: "Composition over inheritance",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Composition_over_inheritance",
  },
  "wiki-coupling": {
    title: "Coupling (computer programming)",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Coupling_(computer_programming)",
  },
  "wiki-demeter": {
    title: "Law of Demeter",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Law_of_Demeter",
  },
  "wiki-dry": {
    title: "Don't repeat yourself",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Don%27t_repeat_yourself",
  },
  "wiki-dynarray": {
    title: "Dynamic array",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Dynamic_array",
  },
  "wiki-exception-safety": {
    title: "Exception safety",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Exception_safety",
  },
  "wiki-fib": {
    title: "Memoization",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Memoization",
  },
  "wiki-floyd": {
    title: "Cycle detection",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Cycle_detection",
  },
  "wiki-hash-dos": {
    title: "Collision attack",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Collision_attack",
  },
  "wiki-isp": {
    title: "Interface segregation principle",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Interface_segregation_principle",
  },
  "wiki-kadane": {
    title: "Maximum subarray problem",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Maximum_subarray_problem",
  },
  "wiki-kiss": {
    title: "KISS principle",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/KISS_principle",
  },
  "wiki-kway": {
    title: "k-way merge algorithm",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/K-way_merge_algorithm",
  },
  "wiki-lapsed-listener": {
    title: "Lapsed listener problem",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Lapsed_listener_problem",
  },
  "wiki-late-binding": {
    title: "Dynamic dispatch",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Dynamic_dispatch",
  },
  "wiki-locality": {
    title: "Locality of reference",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Locality_of_reference",
  },
  "wiki-lru": {
    title: "Cache replacement policies",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Cache_replacement_policies",
  },
  "wiki-lsp": {
    title: "Liskov substitution principle",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Liskov_substitution_principle",
  },
  "wiki-median": {
    title: "Median",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Median",
  },
  "wiki-multiple": {
    title: "Multiple inheritance",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Multiple_inheritance",
  },
  "wiki-oop": {
    title: "Object-oriented programming",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Object-oriented_programming",
  },
  "wiki-open-closed": {
    title: "Open–closed principle",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Open%E2%80%93closed_principle",
  },
  "wiki-parnas": {
    title: "Information hiding",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Information_hiding",
  },
  "wiki-quickselect": {
    title: "Quickselect",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Quickselect",
  },
  "wiki-tail": {
    title: "Tail call",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Tail_call",
  },
  "wiki-timsort": {
    title: "Timsort",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Timsort",
  },
  "wiki-topological": {
    title: "Topological sorting",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Topological_sorting",
  },
  "wiki-xor": {
    title: "Exclusive or",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Exclusive_or",
  },
} as const;

export type SourceId = keyof typeof SOURCES;

export function cite(...ids: SourceId[]): AnswerInput["references"] {
  return ids.map((id) => ({ ...SOURCES[id] }));
}
