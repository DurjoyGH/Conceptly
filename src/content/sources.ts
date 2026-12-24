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
  "cs-visualgo": {
    title: "Binary Search Tree, AVL Tree",
    publisher: "VisuAlgo",
    url: "https://visualgo.net/en/bst",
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
  "gfg-3sum": {
    title: "3 Sum - Find All Triplets with Zero Sum",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/find-triplets-array-whose-sum-equal-zero/",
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
  "gfg-palindrome": {
    title: "Sentence Palindrome",
    publisher: "GeeksforGeeks",
    url: "https://www.geeksforgeeks.org/dsa/sentence-palindrome-palindrome-removing-spaces-dots-etc/",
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
  "ms-stack": {
    title: "/STACK (Stack allocations)",
    publisher: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/cpp/build/reference/stack-stack-allocations",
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
  "py-bisect": {
    title: "bisect — Array bisection algorithm",
    publisher: "Python documentation",
    url: "https://docs.python.org/3/library/bisect.html",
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
  "stanford-161-greedy": {
    title: "CS161 Lecture 13: Greedy Algorithms",
    publisher: "Stanford CS161",
    url: "https://web.stanford.edu/class/archive/cs/cs161/cs161.1138/lectures/13/Small13.pdf",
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
  "wiki-coin": {
    title: "Change-making problem",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Change-making_problem",
  },
  "wiki-dynarray": {
    title: "Dynamic array",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Dynamic_array",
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
  "wiki-kadane": {
    title: "Maximum subarray problem",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Maximum_subarray_problem",
  },
  "wiki-kway": {
    title: "k-way merge algorithm",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/K-way_merge_algorithm",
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
  "wiki-median": {
    title: "Median",
    publisher: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Median",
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
