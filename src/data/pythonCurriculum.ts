import type { PythonTopic } from '../types/study';

export interface CurriculumGroup {
  groupTitle: string;
  topics: string[];
}

export interface CurriculumModule {
  id: string;
  number: string;
  title: string;
  level: string;
  moduleTopic: PythonTopic;
  description: string;
  groups: CurriculumGroup[];
}

export const COMMON_COMPLEXITIES_TABLE: Array<{
  complexity: string;
  meaning: string;
  example: string;
}> = [
  { complexity: 'O(1)', meaning: 'Constant', example: 'Array index lookup, hash dict read' },
  { complexity: 'O(log n)', meaning: 'Logarithmic', example: 'Binary search on sorted array' },
  { complexity: 'O(n)', meaning: 'Linear', example: 'Single pass traversal, Kadane’s algorithm' },
  { complexity: 'O(n log n)', meaning: 'Linearithmic', example: 'Merge Sort, Heap Sort, Timsort' },
  { complexity: 'O(n²)', meaning: 'Quadratic', example: 'Nested pair loops, Bubble/Insertion Sort worst case' },
  { complexity: 'O(2ⁿ)', meaning: 'Exponential', example: 'Naive subsets or unmemoized recursive Fibonacci' },
  { complexity: 'O(n!)', meaning: 'Factorial', example: 'Generating all permutations or naive TSP' },
];

export const PYTHON_CURRICULUM: CurriculumModule[] = [
  {
    id: 'module-1',
    number: '01',
    title: 'Programming Fundamentals',
    level: 'Python Prerequisites',
    moduleTopic: '1. Programming Fundamentals',
    description:
      'Before starting DSA, master core Python syntax, built-in collections (lists, strings, tuples, sets, dictionaries), functions, recursion basics, and classic practice programs.',
    groups: [
      {
        groupTitle: 'Core Python Concepts',
        topics: [
          'Variables and data types',
          'Input and output',
          'Operators',
          'Conditional statements',
          'For and while loops',
          'Nested loops',
          'Functions',
          'Lists',
          'Strings',
          'Tuples',
          'Sets',
          'Dictionaries',
          'Recursion basics',
        ],
      },
      {
        groupTitle: 'Practice Problems',
        topics: [
          'Number patterns',
          'Prime numbers',
          'Palindrome',
          'Armstrong number',
          'Fibonacci series',
          'Factorial',
        ],
      },
    ],
  },
  {
    id: 'module-2',
    number: '02',
    title: 'Time and Space Complexity',
    level: 'Essential DSA Foundation',
    moduleTopic: '2. Time and Space Complexity',
    description:
      'Learn how to measure algorithm runtime and memory growth asymptotically across best, average, and worst cases using Big O, Big Omega, and Big Theta notation.',
    groups: [
      {
        groupTitle: 'Asymptotic Analysis & Bounds',
        topics: [
          'What is an algorithm?',
          'Time complexity',
          'Space complexity',
          'Best case',
          'Average case',
          'Worst case',
          'Big O notation',
          'Big Omega notation',
          'Big Theta notation',
          'Complexity analysis of loops',
          'Complexity analysis of nested loops',
          'Complexity analysis of recursion',
        ],
      },
      {
        groupTitle: 'Common Complexities',
        topics: [
          'O(1) Constant',
          'O(log n) Logarithmic',
          'O(n) Linear',
          'O(n log n) Linearithmic',
          'O(n²) Quadratic',
          'O(2ⁿ) Exponential',
          'O(n!) Factorial',
        ],
      },
    ],
  },
  {
    id: 'module-3',
    number: '03',
    title: 'Arrays',
    level: 'Core DSA · Very Important',
    moduleTopic: '3. Arrays',
    description:
      'Master contiguous-sequence operations, array rotations, duplicate removal, and interview classics like Kadane’s Algorithm and Product of Array Except Self.',
    groups: [
      {
        groupTitle: 'Core Operations & Transformations',
        topics: [
          'Introduction to arrays',
          'Array traversal',
          'Array insertion',
          'Array deletion',
          'Array searching',
          'Array updating',
          'Array rotation',
          'Reverse an array',
          'Find maximum and minimum',
          'Second largest element',
          'Remove duplicates',
          'Merge two arrays',
          'Move zeroes',
        ],
      },
      {
        groupTitle: 'Key Array Algorithms & Subarrays',
        topics: [
          "Kadane's Algorithm",
          'Majority Element',
          'Missing Number',
          'Product of Array Except Self',
          'Subarray problems',
        ],
      },
    ],
  },
  {
    id: 'module-4',
    number: '04',
    title: 'Strings',
    level: 'Core DSA',
    moduleTopic: '4. Strings',
    description:
      'Solve string manipulation, frequency counting, sliding-window substring problems, compression, and linear-time pattern matching (KMP, Rabin-Karp, Z Algorithm).',
    groups: [
      {
        groupTitle: 'String Fundamentals & Classic Problems',
        topics: [
          'String creation',
          'String indexing',
          'String slicing',
          'String traversal',
          'String comparison',
          'String reversal',
          'Palindrome checking',
          'Anagram problems',
          'Character frequency',
          'Duplicate characters',
          'Longest common prefix',
          'Longest substring without repeating characters',
          'String compression',
        ],
      },
      {
        groupTitle: 'Pattern Matching Algorithms',
        topics: ['Pattern matching', 'KMP Algorithm', 'Rabin-Karp Algorithm', 'Z Algorithm'],
      },
    ],
  },
  {
    id: 'module-5',
    number: '05',
    title: 'Searching Algorithms',
    level: 'Core DSA',
    moduleTopic: '5. Searching Algorithms',
    description:
      'Apply linear scan and binary search variants—including lower/upper bounds, rotated sorted arrays, peak finding, and Binary Search on Answer.',
    groups: [
      {
        groupTitle: 'Search Techniques & Binary Search Variants',
        topics: [
          'Linear Search',
          'Binary Search',
          'Binary Search on Answer',
          'Lower Bound',
          'Upper Bound',
          'Search Insert Position',
          'Search in Rotated Sorted Array',
          'Find First and Last Position',
          'Find Peak Element',
          'Square Root using Binary Search',
        ],
      },
    ],
  },
  {
    id: 'module-6',
    number: '06',
    title: 'Sorting Algorithms',
    level: 'Core DSA',
    moduleTopic: '6. Sorting Algorithms',
    description:
      'Implement elementary, divide-and-conquer, heap-based, and linear-time sorting algorithms while evaluating stability, in-place memory, and time bounds.',
    groups: [
      {
        groupTitle: 'Sorting Algorithms',
        topics: [
          'Bubble Sort',
          'Selection Sort',
          'Insertion Sort',
          'Merge Sort',
          'Quick Sort',
          'Heap Sort',
          'Counting Sort',
          'Radix Sort',
          'Bucket Sort',
        ],
      },
      {
        groupTitle: 'Sorting Analysis & Properties',
        topics: [
          'Sorting time complexity',
          'Stable vs Unstable sorting',
          'In-place vs Out-of-place sorting',
        ],
      },
    ],
  },
  {
    id: 'module-7',
    number: '07',
    title: 'Hashing',
    level: 'Core DSA',
    moduleTopic: '7. Hashing',
    description:
      'Use hash functions, collision resolution, and Python sets/dictionaries to achieve O(1) expected lookups across Two Sum, Group Anagrams, and prefix-hash problems.',
    groups: [
      {
        groupTitle: 'Hash Tables & Python Primitives',
        topics: [
          'Hashing concepts',
          'Hash functions',
          'Hash tables',
          'Hash collisions',
          'Sets',
          'Dictionaries',
        ],
      },
      {
        groupTitle: 'Hashing Interview Problems',
        topics: [
          'Frequency counting',
          'Two Sum',
          'Group Anagrams',
          'Subarray Sum Equals K',
          'Longest Consecutive Sequence',
          'First Non-Repeating Character',
        ],
      },
    ],
  },
  {
    id: 'module-8',
    number: '08',
    title: 'Two Pointers and Sliding Window',
    level: 'Interview Patterns',
    moduleTopic: '8. Two Pointers and Sliding Window',
    description:
      'Eliminate redundant O(n²) brute-force scans with opposite, same-direction, and fast/slow pointers alongside fixed and variable sliding windows.',
    groups: [
      {
        groupTitle: 'Two Pointers',
        topics: [
          'Opposite direction pointers',
          'Same direction pointers',
          'Fast and slow pointers',
          'Pair Sum',
          'Three Sum',
          'Container With Most Water',
          'Remove Duplicates from Sorted Array',
        ],
      },
      {
        groupTitle: 'Sliding Window',
        topics: [
          'Fixed-size sliding window',
          'Variable-size sliding window',
          'Maximum Sum Subarray',
          'Maximum Average Subarray',
          'Longest Substring Without Repeating Characters',
          'Minimum Window Substring',
          'Permutation in String',
        ],
      },
    ],
  },
  {
    id: 'module-9',
    number: '09',
    title: 'Linked Lists',
    level: 'Pointer Data Structures',
    moduleTopic: '9. Linked Lists',
    description:
      'Build singly, doubly, and circular linked lists and master in-place pointer rewiring for reversal, cycle detection, merging, intersections, and k-group reversal.',
    groups: [
      {
        groupTitle: 'Linked List Variants & Operations',
        topics: [
          'Introduction to Linked Lists',
          'Singly Linked List',
          'Doubly Linked List',
          'Circular Linked List',
          'Insertion',
          'Deletion',
          'Traversal',
        ],
      },
      {
        groupTitle: 'Pointer Manipulation Problems',
        topics: [
          'Reversing a Linked List',
          'Find Middle Node',
          'Detect Cycle',
          'Remove Cycle',
          'Merge Two Sorted Lists',
          'Intersection of Two Linked Lists',
          'Reverse Nodes in K Groups',
        ],
      },
    ],
  },
  {
    id: 'module-10',
    number: '10',
    title: 'Stack and Queue',
    level: 'Linear ADTs',
    moduleTopic: '10. Stack and Queue',
    description:
      'Harness LIFO stacks (monotonic stack, Min Stack, histogram rectangle) and FIFO queues (circular queue, deque, priority queue, sliding window maximum).',
    groups: [
      {
        groupTitle: 'Stack',
        topics: [
          'Stack operations',
          'Push and Pop',
          'Stack implementation',
          'Balanced Parentheses',
          'Next Greater Element',
          'Previous Smaller Element',
          'Monotonic Stack',
          'Min Stack',
          'Largest Rectangle in Histogram',
        ],
      },
      {
        groupTitle: 'Queue',
        topics: [
          'Queue operations',
          'Circular Queue',
          'Deque',
          'Priority Queue',
          'Queue using Stacks',
          'Stack using Queues',
          'Sliding Window Maximum',
        ],
      },
    ],
  },
  {
    id: 'module-11',
    number: '11',
    title: 'Recursion and Backtracking',
    level: 'Decision Trees & Search',
    moduleTopic: '11. Recursion and Backtracking',
    description:
      'Reason about call-stack frames, base conditions, and recursion trees, then prune combinatorial state spaces in Subsets, Permutations, N-Queens, and Sudoku Solver.',
    groups: [
      {
        groupTitle: 'Recursion',
        topics: [
          'Recursion basics',
          'Base condition',
          'Recursive calls',
          'Recursion tree',
          'Stack memory',
          'Tail recursion',
          'Recursion vs Iteration',
        ],
      },
      {
        groupTitle: 'Backtracking',
        topics: [
          'Subsets',
          'Permutations',
          'Combinations',
          'N-Queens',
          'Sudoku Solver',
          'Rat in a Maze',
          'Word Search',
          'Combination Sum',
        ],
      },
    ],
  },
  {
    id: 'module-12',
    number: '12',
    title: 'Trees',
    level: 'Hierarchical DSA',
    moduleTopic: '12. Trees',
    description:
      'Understand binary tree properties, recursive/iterative DFS & BFS traversals, diameter, lowest common ancestor, symmetry checks, and maximum path sums.',
    groups: [
      {
        groupTitle: 'Tree Concepts & Binary Tree Types',
        topics: [
          'Introduction to Trees',
          'Tree terminology',
          'Binary Trees',
          'Full Binary Tree',
          'Complete Binary Tree',
          'Perfect Binary Tree',
          'Balanced Binary Tree',
          'Tree representation',
        ],
      },
      {
        groupTitle: 'Traversals & Classic Tree Algorithms',
        topics: [
          'Preorder Traversal',
          'Inorder Traversal',
          'Postorder Traversal',
          'Level Order Traversal',
          'Height of Tree',
          'Diameter of Tree',
          'Lowest Common Ancestor',
          'Check Symmetric Tree',
          'Maximum Path Sum',
        ],
      },
    ],
  },
  {
    id: 'module-13',
    number: '13',
    title: 'Binary Search Trees (BST)',
    level: 'Ordered Trees',
    moduleTopic: '13. Binary Search Trees (BST)',
    description:
      'Leverage the BST invariant for O(h) search, insertion, deletion, range validation, kth order statistics, BST LCA, and balanced construction from sorted arrays.',
    groups: [
      {
        groupTitle: 'BST Operations & Interview Problems',
        topics: [
          'Introduction to BST',
          'Search in BST',
          'Insert in BST',
          'Delete in BST',
          'Minimum and Maximum',
          'Validate BST',
          'Kth Smallest Element',
          'Kth Largest Element',
          'Lowest Common Ancestor in BST',
          'Convert Sorted Array to BST',
        ],
      },
    ],
  },
  {
    id: 'module-14',
    number: '14',
    title: 'Heap and Priority Queue',
    level: 'Heaps & Top-K Patterns',
    moduleTopic: '14. Heap and Priority Queue',
    description:
      'Implement min/max heaps, bottom-up heapify, Heap Sort, Top-K frequency queries, K-way list merging, and two-heap running median streams using heapq.',
    groups: [
      {
        groupTitle: 'Heap Internals & Priority Queue Problems',
        topics: [
          'Min Heap',
          'Max Heap',
          'Heapify',
          'Heap Insertion',
          'Heap Deletion',
          'Heap Sort',
          'Priority Queue',
          'Kth Largest Element',
          'Kth Smallest Element',
          'Top K Frequent Elements',
          'Merge K Sorted Lists',
          'Find Median from Data Stream',
        ],
      },
    ],
  },
  {
    id: 'module-15',
    number: '15',
    title: 'Trie',
    level: 'Prefix Trees',
    moduleTopic: '15. Trie',
    description:
      'Build prefix trees for O(L) dictionary lookup, prefix counting, lazy node deletion, wildcard Word Dictionary, Word Search II, and auto-complete ranking.',
    groups: [
      {
        groupTitle: 'Trie Operations & Applications',
        topics: [
          'Introduction to Trie',
          'Trie Insertion',
          'Trie Searching',
          'Prefix Searching',
          'Delete from Trie',
          'Word Dictionary',
          'Word Search II',
          'Auto-complete System',
        ],
      },
    ],
  },
  {
    id: 'module-16',
    number: '16',
    title: 'Graphs',
    level: 'Advanced Interviews',
    moduleTopic: '16. Graphs',
    description:
      'Master graph representations, BFS/DFS, cycle detection, topological ordering, shortest paths (Dijkstra, Bellman-Ford, Floyd-Warshall), MSTs, DSU, SCCs, and bridges.',
    groups: [
      {
        groupTitle: 'Terminology & Representations',
        topics: [
          'Graph terminology',
          'Directed Graph',
          'Undirected Graph',
          'Weighted Graph',
          'Unweighted Graph',
          'Graph Representation',
          'Adjacency Matrix',
          'Adjacency List',
        ],
      },
      {
        groupTitle: 'Traversals, Shortest Paths & Connectivity',
        topics: [
          'Breadth First Search (BFS)',
          'Depth First Search (DFS)',
          'Connected Components',
          'Cycle Detection',
          'Bipartite Graph',
          'Topological Sorting',
          'Shortest Path Algorithms',
          "Dijkstra's Algorithm",
          'Bellman-Ford Algorithm',
          'Floyd-Warshall Algorithm',
          'Disjoint Set Union (DSU)',
          "Kruskal's Algorithm",
          "Prim's Algorithm",
          'Strongly Connected Components',
          'Bridges and Articulation Points',
        ],
      },
    ],
  },
  {
    id: 'module-17',
    number: '17',
    title: 'Greedy Algorithms',
    level: 'Optimization Patterns',
    moduleTopic: '17. Greedy Algorithms',
    description:
      'Prove greedy-choice optimality on interval scheduling, fractional knapsack, job sequencing, coin/gas/jump problems, Huffman coding, and minimum railway platforms.',
    groups: [
      {
        groupTitle: 'Greedy Design & Classic Problems',
        topics: [
          'Greedy approach',
          'Activity Selection',
          'Fractional Knapsack',
          'Job Sequencing',
          'Minimum Number of Coins',
          'Gas Station',
          'Jump Game',
          'Assign Cookies',
          'Huffman Coding',
          'Minimum Platforms',
        ],
      },
    ],
  },
  {
    id: 'module-18',
    number: '18',
    title: 'Dynamic Programming (DP)',
    level: 'Advanced DSA · Very Important',
    moduleTopic: '18. Dynamic Programming (DP)',
    description:
      'Transition from memoized recursion to space-optimized tabulation across 1D, knapsack, subsequence, interval MCM, grid, tree, stock, and bitmask DP patterns.',
    groups: [
      {
        groupTitle: 'Fundamentals',
        topics: [
          'Introduction to DP',
          'Overlapping Subproblems',
          'Optimal Substructure',
          'Memoization',
          'Tabulation',
          'Space Optimization',
        ],
      },
      {
        groupTitle: 'DP Patterns',
        topics: [
          'Fibonacci DP',
          'Climbing Stairs',
          'House Robber',
          'Frog Jump',
          '0/1 Knapsack',
          'Unbounded Knapsack',
          'Subset Sum',
          'Partition Equal Subset Sum',
          'Coin Change',
          'Longest Common Subsequence',
          'Longest Increasing Subsequence',
          'Longest Palindromic Subsequence',
          'Edit Distance',
          'Matrix Chain Multiplication',
          'DP on Grids',
          'DP on Trees',
          'DP on Stocks',
          'Bitmask DP',
        ],
      },
    ],
  },
  {
    id: 'module-19',
    number: '19',
    title: 'Advanced DSA Topics',
    level: 'Competitive & Staff Interviews',
    moduleTopic: '19. Advanced DSA Topics',
    description:
      'Tackle bitmasks, Segment Trees with lazy propagation, Fenwick trees, Sparse Tables, monotonic queues, Network Flow, Aho-Corasick, Sqrt Decomposition, Mo’s Algorithm, and HLD.',
    groups: [
      {
        groupTitle: 'Bitwise, Range Queries & Advanced Structures',
        topics: [
          'Bit Manipulation',
          'XOR techniques',
          'Bitmasking',
          'Segment Trees',
          'Lazy Propagation',
          'Fenwick Tree (Binary Indexed Tree)',
          'Sparse Table',
          'Monotonic Queue',
          'Advanced Graph Algorithms',
          'Network Flow',
          'KMP Pattern Matching',
          'Rabin-Karp',
          'Z Algorithm',
          'Aho-Corasick',
          'Square Root Decomposition',
          "Mo's Algorithm",
          'Heavy Light Decomposition',
        ],
      },
    ],
  },
];

export const TOTAL_CURRICULUM_TOPICS = PYTHON_CURRICULUM.reduce(
  (acc, mod) => acc + mod.groups.reduce((gAcc, g) => gAcc + g.topics.length, 0),
  0
);
