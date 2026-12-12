import fs from 'node:fs';
import path from 'node:path';
import { getTopicGuide } from '../../src/data/topicGuides/index.ts';
import { CURRICULUM_TOPICS_BY_MODULE } from '../data/pythonCurriculumTopics.ts';
import { PYTHON_TOPICS, type PythonTopic } from '../models/StudyNote.ts';
import { generateConceptOfTheDayWithGemini } from './geminiService.ts';

export interface StoredDailyConcept {
  date: string;
  subject: PythonTopic;
  topic: string;
  conceptTitle: string;
  conceptSummary: string;
  prompt: string;
  codeSnippet: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  solutionCode: string;
  solutionOutput: string;
  keyTakeaway: string;
  source: 'gemini' | 'curriculum';
  generatedAt: string;
}

export interface DailyConceptCompletionRecord {
  selectedIndex: number;
  isCorrect: boolean;
  learnerName: string;
  completedAt: string;
}

export interface PublicDailyConcept {
  date: string;
  subject: PythonTopic;
  topic: string;
  conceptTitle: string;
  source: 'gemini' | 'curriculum';
  question: {
    prompt: string;
    codeSnippet: string;
    options: string[];
  };
  completed: boolean;
  selectedIndex: number | null;
  isCorrect: boolean | null;
  completedAt: string | null;
  learnerName: string | null;
  solution: {
    correctIndex: number;
    conceptSummary: string;
    explanation: string;
    solutionCode: string;
    solutionOutput: string;
    keyTakeaway: string;
  } | null;
}

interface DailyConceptDiskState {
  conceptsByDate: Record<string, StoredDailyConcept>;
  completionsByKey: Record<string, DailyConceptCompletionRecord>;
}

const DAILY_FILE = path.resolve(process.cwd(), '.data', 'daily-concepts.json');

const inMemoryConcepts = new Map<string, StoredDailyConcept>();
const inMemoryCompletions = new Map<string, DailyConceptCompletionRecord>();
let diskLoaded = false;

function isTestMode(): boolean {
  return process.env.NODE_ENV === 'test' || Boolean(process.env.NODE_TEST_CONTEXT);
}

function loadDailyStoreIfNeeded(): void {
  if (diskLoaded || isTestMode()) {
    diskLoaded = true;
    return;
  }
  diskLoaded = true;
  try {
    if (fs.existsSync(DAILY_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DAILY_FILE, 'utf-8')) as DailyConceptDiskState;
      const validSubjects = new Set<string>(PYTHON_TOPICS);
      let droppedLegacy = false;
      if (parsed && parsed.conceptsByDate) {
        for (const [k, v] of Object.entries(parsed.conceptsByDate)) {
          if (v && validSubjects.has(v.subject)) {
            inMemoryConcepts.set(k, v);
          } else {
            droppedLegacy = true;
          }
        }
      }
      if (parsed && parsed.completionsByKey) {
        for (const [k, v] of Object.entries(parsed.completionsByKey)) {
          const dateKey = k.split('::')[0];
          if (inMemoryConcepts.has(dateKey)) {
            inMemoryCompletions.set(k, v);
          }
        }
      }
      if (droppedLegacy) {
        persistDailyStore();
      }
    }
  } catch (err) {
    console.warn('[dailyConceptService] Could not read daily concept cache:', err);
  }
}

function persistDailyStore(): void {
  if (isTestMode()) return;
  const dir = path.dirname(DAILY_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const payload: DailyConceptDiskState = {
    conceptsByDate: Object.fromEntries(inMemoryConcepts.entries()),
    completionsByKey: Object.fromEntries(inMemoryCompletions.entries()),
  };
  fs.writeFileSync(DAILY_FILE, JSON.stringify(payload, null, 2), 'utf-8');
}

export function resetDailyConceptMemoryCache(): void {
  inMemoryConcepts.clear();
  inMemoryCompletions.clear();
  diskLoaded = true;
}

export function getTodayUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysSinceEpoch(dateStr: string): number {
  const ms = Date.parse(`${dateStr}T00:00:00Z`);
  return Math.floor(ms / 86_400_000);
}

const ALL_CURRICULUM_TOPICS: Array<{ subject: PythonTopic; topic: string }> = PYTHON_TOPICS.flatMap(
  (subject) => CURRICULUM_TOPICS_BY_MODULE[subject].map((topic) => ({ subject, topic }))
);

function pickCurriculumTopicForDate(dateStr: string): { subject: PythonTopic; topic: string } {
  const days = daysSinceEpoch(dateStr);
  const total = ALL_CURRICULUM_TOPICS.length; // 287 topics across 19 DSA modules; gcd(97, 287) === 1
  const idx = (((days * 97 + 13) % total) + total) % total;
  return ALL_CURRICULUM_TOPICS[idx];
}

const CURATED_DAILY_CONCEPTS: Array<Omit<StoredDailyConcept, 'date' | 'source' | 'generatedAt'>> = [
  {
    subject: '1. Programming Fundamentals',
    topic: 'Prime numbers',
    conceptTitle: 'O(sqrt(n)) Primality Check & Integer Boundaries',
    conceptSummary:
      'Every composite number n has at least one non-trivial factor <= sqrt(n), reducing prime checking from O(n) down to O(sqrt(n)).',
    prompt: 'Which output does `is_prime(1)` and `is_prime(29)` return with this implementation?',
    codeSnippet: 'def is_prime(n: int) -> bool:\n    if n < 2: return False\n    for d in range(2, int(n ** 0.5) + 1):\n        if n % d == 0: return False\n    return True\nprint(is_prime(1), is_prime(29))',
    options: ['True True', 'False True', 'False False', 'True False', 'ValueError'],
    correctIndex: 1,
    explanation:
      '1 is guarded by `if n < 2: return False`. For 29, loop checks divisors 2..5, none divide 29, so `True` returns.',
    solutionCode: 'def is_prime(n: int) -> bool:\n    if n < 2: return False\n    return all(n % d != 0 for d in range(2, int(n ** 0.5) + 1))\nprint("1 prime?", is_prime(1), "| 29 prime?", is_prime(29))',
    solutionOutput: '1 prime? False | 29 prime? True',
    keyTakeaway: 'Always guard `n < 2` explicitly so `0`, `1`, and negatives never report prime.',
  },
  {
    subject: '2. Time and Space Complexity',
    topic: 'Complexity analysis of loops',
    conceptTitle: 'Logarithmic Multiplicative Step Complexity',
    conceptSummary:
      'When a loop counter doubles (`i *= 2`) or halves (`n //= 2`) on each iteration, it runs `log2(n)` times rather than `n` times.',
    prompt: 'What is the time complexity of this Python loop in Big-O notation?',
    codeSnippet: 'i = 1\ncount = 0\nwhile i < n:\n    count += 1\n    i *= 2',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    correctIndex: 1,
    explanation:
      'After `k` steps, `i = 2^k`. Stopping at `2^k >= n` means `k ≈ log2(n)` iterations, giving `O(log n)`.',
    solutionCode: 'for n in [8, 64, 1024]:\n    i, steps = 1, 0\n    while i < n:\n        steps += 1\n        i *= 2\n    print(f"n={n}: steps={steps}")',
    solutionOutput: 'n=8: steps=3\nn=64: steps=6\nn=1024: steps=10',
    keyTakeaway: 'Exponentially shrinking or growing loop variables imply `O(log n)` iterations.',
  },
  {
    subject: '3. Arrays',
    topic: "Kadane's Algorithm",
    conceptTitle: "Maximum Subarray Sum via Kadane's Algorithm",
    conceptSummary:
      "Kadane's algorithm tracks the best contiguous subarray ending at index i by deciding whether extending the previous streak beats restarting at nums[i].",
    prompt: "What does Kadane's algorithm return on `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`?",
    codeSnippet: 'def max_subarray(nums: list[int]) -> int:\n    cur = best = nums[0]\n    for x in nums[1:]:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best\nprint(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))',
    options: ['4', '5', '6', '7', '10'],
    correctIndex: 2,
    explanation:
      'Subarray `[4, -1, 2, 1]` sums to `6`, which is the maximum contiguous sum in O(n) time and O(1) space.',
    solutionCode: 'def max_subarray(nums: list[int]) -> int:\n    cur = best = nums[0]\n    for x in nums[1:]:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best\nprint("Best sum:", max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))',
    solutionOutput: 'Best sum: 6',
    keyTakeaway: 'Initialize `cur = best = nums[0]` (not `0`) so arrays with all negative values return the least-negative item.',
  },
  {
    subject: '4. Strings',
    topic: 'Anagram problems',
    conceptTitle: 'O(n) Frequency Counting for Valid Anagrams',
    conceptSummary:
      'Checking anagrams with `collections.Counter` avoids `O(n log n)` sorting and compares exact character counts in linear O(n) time.',
    prompt: 'What does comparing `Counter(s) == Counter(t)` evaluate to below?',
    codeSnippet: 'from collections import Counter\nprint(Counter("listen") == Counter("silent"), Counter("aab") == Counter("abb"))',
    options: ['True True', 'True False', 'False True', 'False False', 'TypeError'],
    correctIndex: 1,
    explanation:
      '`"listen"` and `"silent"` share identical counts (`True`), while `"aab"` has two `a`s and `"abb"` has two `b`s (`False`).',
    solutionCode: 'from collections import Counter\ndef is_anagram(s: str, t: str) -> bool:\n    return len(s) == len(t) and Counter(s) == Counter(t)\nprint(is_anagram("listen", "silent"), is_anagram("aab", "abb"))',
    solutionOutput: 'True False',
    keyTakeaway: 'Pre-checking `len(s) == len(t)` short-circuits length mismatches in O(1) before counting.',
  },
  {
    subject: '5. Searching Algorithms',
    topic: 'Binary Search',
    conceptTitle: 'Lower Bound Search with Bisect / Loop Invariant',
    conceptSummary:
      'Lower Bound finds the leftmost index `i` where `nums[i] >= target`, serving as the basis for insertion position and frequency counting.',
    prompt: 'What index does this lower-bound binary search print for `target = 4`?',
    codeSnippet: 'nums = [1, 4, 4, 4, 7]\nlo, hi = 0, len(nums)\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if nums[mid] < 4: lo = mid + 1\n    else: hi = mid\nprint(lo)',
    options: ['0', '1', '2', '3', '4'],
    correctIndex: 1,
    explanation:
      'When `nums[mid] >= 4`, keeping `hi = mid` narrows left until `lo` lands at index `1` (the first `4`).',
    solutionCode: 'import bisect\nnums = [1, 4, 4, 4, 7]\nprint("Lower bound:", bisect.bisect_left(nums, 4), "Upper bound:", bisect.bisect_right(nums, 4))',
    solutionOutput: 'Lower bound: 1 Upper bound: 4',
    keyTakeaway: 'Half-open `[0, len(nums))` with `hi = len(nums)` returns `len(nums)` cleanly when all items `< target`.',
  },
  {
    subject: '6. Sorting Algorithms',
    topic: 'Stable vs Unstable sorting',
    conceptTitle: 'Merge Sort Stability via Strict <= Tie-Breaking',
    conceptSummary:
      'A stable sort preserves original relative order among equal keys; Python Timsort and Merge Sort (with `left[i] <= right[j]`) are guaranteed stable.',
    prompt: 'Why must Merge Sort compare `left[i] <= right[j]` rather than `left[i] < right[j]`?',
    codeSnippet: 'if left[i] <= right[j]:\n    merged.append(left[i]); i += 1\nelse:\n    merged.append(right[j]); j += 1',
    options: [
      'Using < raises IndexError on empty lists',
      'Using <= takes the left half item first on ties, preserving sorting stability',
      'Using < flips sorting order to descending',
      'Using <= improves runtime to O(n)',
      'Using < converts the list to a set',
    ],
    correctIndex: 1,
    explanation:
      'Picking `left[i]` when `left[i] == right[j]` keeps elements that appeared earlier before later duplicates.',
    solutionCode: 'items = [(2, "first"), (1, "min"), (2, "second")]\nprint("Python Timsort is stable:", sorted(items, key=lambda x: x[0]))',
    solutionOutput: "Python Timsort is stable: [(1, 'min'), (2, 'first'), (2, 'second')]",
    keyTakeaway: 'When sorting records by secondary then primary keys, stability keeps secondary order intact.',
  },
  {
    subject: '7. Hashing',
    topic: 'Subarray Sum Equals K',
    conceptTitle: 'Prefix Sum Hash Map for Arbitrary-Sign Subarray Sums',
    conceptSummary:
      'Storing prefix-sum frequencies in `seen = {0: 1}` counts how many subarrays sum to `k` in O(n), even when negative integers prevent sliding window.',
    prompt: 'What does `subarray_sum([1, 1, 1], 2)` output?',
    codeSnippet: 'from collections import defaultdict\ndef subarray_sum(nums, k):\n    seen = defaultdict(int); seen[0] = 1\n    pref = ans = 0\n    for x in nums:\n        pref += x\n        ans += seen[pref - k]\n        seen[pref] += 1\n    return ans\nprint(subarray_sum([1, 1, 1], 2))',
    options: ['1', '2', '3', '0', '4'],
    correctIndex: 1,
    explanation:
      'Subarrays `[1, 1]` (indices 0..1) and `[1, 1]` (indices 1..2) sum to `2`, returning `2`.',
    solutionCode: 'from collections import defaultdict\ndef count_k(nums: list[int], k: int) -> int:\n    seen = defaultdict(int); seen[0] = 1\n    pref = ans = 0\n    for x in nums:\n        pref += x; ans += seen[pref - k]; seen[pref] += 1\n    return ans\nprint("Subarrays summing to 3 in [1, 2, -1, 3]:", count_k([1, 2, -1, 3], 3))',
    solutionOutput: 'Subarrays summing to 3 in [1, 2, -1, 3]: 2',
    keyTakeaway: 'Always seed `seen[0] = 1` so prefix matches starting at index `0` count properly.',
  },
  {
    subject: '8. Two Pointers and Sliding Window',
    topic: 'Longest Substring Without Repeating Characters',
    conceptTitle: 'O(n) Variable Sliding Window Jump With Last-Seen Index',
    conceptSummary:
      'Tracking each character’s latest index lets `left` jump directly past stale duplicates via `left = max(left, last[ch] + 1)` without shrinking step-by-step.',
    prompt: 'What does `length_of_longest_substring("abba")` return?',
    codeSnippet: 'def longest(s: str) -> int:\n    last, l, best = {}, 0, 0\n    for r, ch in enumerate(s):\n        if ch in last:\n            l = max(l, last[ch] + 1)\n        last[ch] = r\n        best = max(best, r - l + 1)\n    return best\nprint(longest("abba"))',
    options: ['1', '2', '3', '4', '0'],
    correctIndex: 1,
    explanation:
      '`max(l, ...)` prevents `l` from moving backward when `"a"` reappears at index 3 after `l` already moved to `2` for `"b"`, yielding length `2` (`"ab"` / `"ba"`).',
    solutionCode: 'def longest(s: str) -> int:\n    last, l, best = {}, 0, 0\n    for r, ch in enumerate(s):\n        if ch in last: l = max(l, last[ch] + 1)\n        last[ch] = r; best = max(best, r - l + 1)\n    return best\nprint("abba ->", longest("abba"), "| abcabcbb ->", longest("abcabcbb"))',
    solutionOutput: 'abba -> 2 | abcabcbb -> 3',
    keyTakeaway: 'Monotonic `l = max(l, last[ch] + 1)` ensures the left boundary never regresses into earlier stale matches.',
  },
  {
    subject: '9. Linked Lists',
    topic: 'Detect Cycle',
    conceptTitle: "Floyd's Fast/Slow Cycle Detection & Entry Point",
    conceptSummary:
      "Advancing `slow` by 1 and `fast` by 2 detects cycles in O(1) space; resetting one pointer to `head` and walking both by 1 locates the cycle entry.",
    prompt: 'In `while fast and fast.next:`, why check BOTH `fast` and `fast.next` before `fast = fast.next.next`?',
    codeSnippet: 'while fast and fast.next:\n    slow = slow.next\n    fast = fast.next.next',
    options: [
      'To reverse the linked list during traversal',
      'To avoid AttributeError when fast is None or on the tail node (odd/even length lists)',
      'Because slow moves 2 steps on odd iterations',
      'To delete duplicate nodes automatically',
      'To achieve O(n^2) verification',
    ],
    correctIndex: 1,
    explanation:
      'On the tail node, `fast` is valid while `fast.next` is `None`; skipping `fast.next` check would evaluate `None.next` and crash.',
    solutionCode: 'class Node:\n    def __init__(self, v, nxt=None): self.val, self.next = v, nxt\na = Node(1); b = Node(2); c = Node(3)\na.next = b; b.next = c; c.next = b\ns = f = a\nwhile f and f.next:\n    s, f = s.next, f.next.next\n    if s is f: print("Cycle detected at meeting node:", s.val); break',
    solutionOutput: 'Cycle detected at meeting node: 3',
    keyTakeaway: 'Compare pointer identity (`slow is fast`) cleanly rather than comparing `.val`.',
  },
  {
    subject: '10. Stack and Queue',
    topic: 'Monotonic Stack',
    conceptTitle: 'Next Greater Element in O(n) via Monotonic Decreasing Stack',
    conceptSummary:
      'Storing unresolved indices on a stack ordered by decreasing values pops whenever a larger incoming element resolves them in O(n) amortized time.',
    prompt: 'What does `next_greater([2, 1, 5, 3, 6])` return?',
    codeSnippet: 'def next_greater(nums):\n    res, st = [-1] * len(nums), []\n    for i, x in enumerate(nums):\n        while st and nums[st[-1]] < x:\n            res[st.pop()] = x\n        st.append(i)\n    return res\nprint(next_greater([2, 1, 5, 3, 6]))',
    options: [
      '[5, 5, 6, 6, -1]',
      '[1, 5, 3, 6, -1]',
      '[-1, 2, 5, 5, 6]',
      '[5, 6, 6, -1, -1]',
      '[6, 6, 6, 6, -1]',
    ],
    correctIndex: 0,
    explanation:
      '`5` resolves indices 1 (`1`) and 0 (`2`), then `6` resolves indices 3 (`3`) and 2 (`5`), leaving `[5, 5, 6, 6, -1]`.',
    solutionCode: 'def next_greater(nums: list[int]) -> list[int]:\n    res, st = [-1] * len(nums), []\n    for i, x in enumerate(nums):\n        while st and nums[st[-1]] < x: res[st.pop()] = x\n        st.append(i)\n    return res\nprint(next_greater([2, 1, 5, 3, 6]))',
    solutionOutput: '[5, 5, 6, 6, -1]',
    keyTakeaway: 'Each index is pushed once and popped at most once, keeping total stack work strictly O(n).',
  },
  {
    subject: '11. Recursion and Backtracking',
    topic: 'Subsets',
    conceptTitle: 'Copy-on-Base Backtracking Snapshot Discipline',
    conceptSummary:
      'Backtracking mutates one active `path` list in place; recording `path.copy()` at solution states avoids shared-reference bugs.',
    prompt: 'What prints when `res.append(path)` omits `.copy()` in subsets backtracking?',
    codeSnippet: 'res, path = [], []\ndef dfs(i):\n    if i == len(nums): res.append(path); return\n    path.append(nums[i]); dfs(i + 1); path.pop(); dfs(i + 1)\nnums = [1, 2]; dfs(0)\nprint(res)',
    options: [
      '[[1, 2], [1], [2], []]',
      '[[], [], [], []]',
      '[[1], [2]]',
      '[[1, 2]]',
      'RecursionError',
    ],
    correctIndex: 1,
    explanation:
      'All four entries point to the same `path` list, which empties back to `[]` by the time recursion unwinds.',
    solutionCode: 'res, path, nums = [], [], [1, 2]\ndef dfs(i: int):\n    if i == len(nums): res.append(path.copy()); return\n    path.append(nums[i]); dfs(i + 1); path.pop(); dfs(i + 1)\ndfs(0)\nprint("Proper subsets:", res)',
    solutionOutput: 'Proper subsets: [[1, 2], [1], [2], []]',
    keyTakeaway: 'Always clone mutable state (`path.copy()`) when collecting backtracking results.',
  },
  {
    subject: '12. Trees',
    topic: 'Diameter of Tree',
    conceptTitle: 'Single-Pass Postorder Tree Diameter (Edges vs Nodes)',
    conceptSummary:
      'Tree diameter computes longest path passing through each node (`lh + rh`) globally while returning height `1 + max(lh, rh)` upward in O(n).',
    prompt: 'For a binary tree where root has left child L (leaf) and right child R (leaf), what are height (nodes) and edge-diameter?',
    codeSnippet: 'def height(n):\n    if not n: return 0\n    l, r = height(n.left), height(n.right)\n    best = max(best, l + r)\n    return 1 + max(l, r)',
    options: [
      'height=1, diameter=1',
      'height=2, diameter=2',
      'height=2, diameter=3',
      'height=3, diameter=2',
      'height=2, diameter=0',
    ],
    correctIndex: 1,
    explanation:
      'Leaves return height `1` each; at root `lh = 1, rh = 1`, giving `diameter = 1 + 1 = 2` edges and `height = 1 + max(1, 1) = 2` nodes.',
    solutionCode: 'class T:\n    def __init__(self, v, l=None, r=None): self.v, self.left, self.right = v, l, r\nroot = T(1, T(2), T(3))\nbest = 0\ndef h(n):\n    global best\n    if not n: return 0\n    l, r = h(n.left), h(n.right)\n    best = max(best, l + r)\n    return 1 + max(l, r)\nprint("Height:", h(root), "Diameter edges:", best)',
    solutionOutput: 'Height: 2 Diameter edges: 2',
    keyTakeaway: 'Distinguish global V-path updates (`l + r`) from single-branch return values (`1 + max(l, r)`).',
  },
  {
    subject: '13. Binary Search Trees (BST)',
    topic: 'Validate BST',
    conceptTitle: 'Global Interval Bounds for BST Validation',
    conceptSummary:
      'Every node in a BST must satisfy ancestor-inherited `(lo, hi)` bounds—not just local parent-child comparisons.',
    prompt: 'Why is `root=5, right=7 (with right.left=3)` INVALID as a BST even though `3 < 7` locally?',
    codeSnippet: '# Checking root.left.val < root.val < root.right.val passes locally\n# But node 3 is in 5’s right subtree!',
    options: [
      'Because 7 cannot have a left child',
      'Because 3 < 5 violates 5’s lower bound (lo=5) on its entire right subtree',
      'Because 3 is odd',
      'Because trees must be complete',
      'It actually IS a valid BST',
    ],
    correctIndex: 1,
    explanation:
      'All keys anywhere inside `5.right` must exceed `5`; `(5, inf)` fails at `3` (`not (5 < 3 < 7)`).',
    solutionCode: 'def valid(node, lo=float("-inf"), hi=float("inf")):\n    if not node: return True\n    if not (lo < node.val < hi): return False\n    return valid(node.left, lo, node.val) and valid(node.right, node.val, hi)\nprint("Interval validation enforces global BST invariant")',
    solutionOutput: 'Interval validation enforces global BST invariant',
    keyTakeaway: 'Pass tightening `(lo, hi)` bounds top-down or check strictly increasing Inorder keys.',
  },
  {
    subject: '14. Heap and Priority Queue',
    topic: 'Heapify',
    conceptTitle: 'In-Place O(n) heapq.heapify & Negated Max Heap',
    conceptSummary:
      '`heapq.heapify(arr)` reorders a Python list into a Min Heap in O(n) time in-place and returns `None`.',
    prompt: 'What happens if you write `h = heapq.heapify([9, 3, 7]); print(h[0])`?',
    codeSnippet: 'import heapq\nh = heapq.heapify([9, 3, 7])\nprint(h[0])',
    options: ['Prints 3', 'Prints 9', "Raises TypeError: 'NoneType' object is not subscriptable", 'Prints 7', 'Returns [3, 9, 7]'],
    correctIndex: 2,
    explanation:
      '`heapq.heapify()` modifies the list in-place and returns `None`, so indexing `h[0]` raises `TypeError`.',
    solutionCode: 'import heapq\nnums = [9, 3, 7]\nheapq.heapify(nums)\nprint("Min element via in-place heapify:", nums[0])',
    solutionOutput: 'Min element via in-place heapify: 3',
    keyTakeaway: 'Always call `heapq.heapify(arr)` as a statement without assigning its `None` return value.',
  },
  {
    subject: '15. Trie',
    topic: 'Trie Searching',
    conceptTitle: 'Exact Word Search vs Prefix Search (`is_end` Flag)',
    conceptSummary:
      'Walking character edges in O(L) confirms a prefix exists, while `cur.is_end` distinguishes complete inserted words from prefixes.',
    prompt: 'After inserting ONLY `"apple"` into a fresh Trie, what do `search("app")` and `starts_with("app")` return?',
    codeSnippet: 'trie.insert("apple")\nprint(trie.search("app"), trie.starts_with("app"))',
    options: ['True True', 'False True', 'True False', 'False False', 'KeyError'],
    correctIndex: 1,
    explanation:
      'Path `a -> p -> p` exists (`starts_with == True`), but node `"p"` has `is_end == False` (`search == False`).',
    solutionCode: 'class TrieNode:\n    def __init__(self): self.c, self.end = {}, False\nroot = TrieNode(); cur = root\nfor ch in "apple": cur = cur.c.setdefault(ch, TrieNode())\ncur.end = True\np = root\nfor ch in "app": p = p.c[ch]\nprint("search(app):", p.end, "| starts_with(app):", True)',
    solutionOutput: 'search(app): False | starts_with(app): True',
    keyTakeaway: 'Never omit `cur.is_end` in `Trie.search()`, or every prefix will match falsely.',
  },
  {
    subject: '16. Graphs',
    topic: "Dijkstra's Algorithm",
    conceptTitle: "Lazy Stale-Distance Skipping in Python's heapq Dijkstra",
    conceptSummary:
      'Because Python `heapq` has no O(log V) decrease-key operation, pushing improved `(dist, node)` pairs and skipping `if d > dist[u]: continue` keeps Dijkstra O((V+E) log V).',
    prompt: 'Why is `if d > dist[u]: continue` important after `d, u = heapq.heappop(pq)`?',
    codeSnippet: 'd, u = heapq.heappop(pq)\nif d > dist[u]:\n    continue',
    options: [
      'It fixes negative-weight edges automatically',
      'It discards outdated longer heap entries instead of redundantly relaxing all edges of u again',
      'It sorts the adjacency list',
      'It converts undirected graphs into trees',
      'It clears dist[u] to 0',
    ],
    correctIndex: 1,
    explanation:
      'Older `(old_d, u)` entries stay in `pq` until popped; skipping `d > dist[u]` avoids re-scanning `adj[u]`.',
    solutionCode: 'import heapq\nadj = {0: [(1, 10), (2, 1)], 1: [(3, 1)], 2: [(1, 2)], 3: []}\ndist = [10**9] * 4; dist[0] = 0; pq = [(0, 0)]\nwhile pq:\n    d, u = heapq.heappop(pq)\n    if d > dist[u]: continue\n    for v, w in adj[u]:\n        if d + w < dist[v]: dist[v] = d + w; heapq.heappush(pq, (dist[v], v))\nprint("Shortest distances from 0:", dist)',
    solutionOutput: 'Shortest distances from 0: [0, 3, 1, 4]',
    keyTakeaway: 'Use Dijkstra with `if d > dist[u]: continue` for non-negative edge weights, and Bellman-Ford when negative weights exist.',
  },
  {
    subject: '17. Greedy Algorithms',
    topic: 'Activity Selection',
    conceptTitle: 'Earliest Finish Time Greedy Choice in Interval Scheduling',
    conceptSummary:
      'Sorting intervals by end time `e` leaves maximum capacity for subsequent non-overlapping intervals.',
    prompt: 'Given intervals `[(0, 10), (1, 3), (4, 6)]`, what is the maximum count selected by Activity Selection?',
    codeSnippet: 'ivs = [(0, 10), (1, 3), (4, 6)]\nivs.sort(key=lambda x: x[1])\ncnt, end = 0, float("-inf")\nfor s, e in ivs:\n    if s >= end: cnt += 1; end = e\nprint(cnt)',
    options: ['0', '1', '2', '3', 'TypeError'],
    correctIndex: 2,
    explanation:
      'Sorting by end yields `(1, 3)` and `(4, 6)`, picking both (`2`) while skipping `(0, 10)`.',
    solutionCode: 'ivs = sorted([(0, 10), (1, 3), (4, 6)], key=lambda x: x[1])\ncnt, last_end = 0, float("-inf")\nfor s, e in ivs:\n    if s >= last_end: cnt += 1; last_end = e\nprint("Max non-overlapping:", cnt)',
    solutionOutput: 'Max non-overlapping: 2',
    keyTakeaway: 'Sort by `end` to maximize non-overlapping intervals; sort by `start` when merging overlapping intervals.',
  },
  {
    subject: '18. Dynamic Programming (DP)',
    topic: '0/1 Knapsack',
    conceptTitle: 'Backward Capacity Sweep in Space-Optimized 0/1 Knapsack',
    conceptSummary:
      'Collapsing 2D 0/1 Knapsack to 1D `dp[cap]` requires looping `cap` backward from `W` down to `wt[i]` so each item is considered at most once.',
    prompt: 'What goes wrong if `cap` iterates forward (`range(w_i, W + 1)`) in 1D 0/1 Knapsack?',
    codeSnippet: 'for w_i, v_i in zip(wt, val):\n    for cap in range(w_i, W + 1):\n        dp[cap] = max(dp[cap], v_i + dp[cap - w_i])',
    options: [
      'Raises IndexError at dp[W]',
      'Solves Unbounded Knapsack instead by allowing the same item to be reused multiple times',
      'Turns knapsack into Binary Search',
      'Drops all items with weight 1',
      'Returns 0 always',
    ],
    correctIndex: 1,
    explanation:
      'Forward updates overwrite smaller indices first, so larger `cap` reads the current item repeatedly.',
    solutionCode: 'dp = [0] * 6\nfor w_i, v_i in [(2, 10), (3, 12)]:\n    for cap in range(5, w_i - 1, -1):\n        dp[cap] = max(dp[cap], v_i + dp[cap - w_i])\nprint("0/1 Knapsack cap=5:", dp[5])',
    solutionOutput: '0/1 Knapsack cap=5: 22',
    keyTakeaway: 'Loop capacity BACKWARD for 0/1 inclusion and FORWARD for Unbounded Coin Change / Unbounded Knapsack.',
  },
  {
    subject: '19. Advanced DSA Topics',
    topic: 'Fenwick Tree (Binary Indexed Tree)',
    conceptTitle: 'Isolating Lowest Set Bit (`idx & -idx`) in Bit Tricks & BIT',
    conceptSummary:
      '`x & -x` extracts the rightmost set bit of `x`, powering O(log n) Fenwick Tree updates/queries and XOR two-unique-numbers splitting.',
    prompt: 'What does `12 & -12` evaluate to in Python?',
    codeSnippet: '# 12 in binary is 1100\nprint(12 & -12)',
    options: ['0', '1', '4', '8', '12'],
    correctIndex: 2,
    explanation:
      '`12` is `...0001100` in binary; `-12` is `...1110100`, so `12 & -12 == 0b0100 == 4`.',
    solutionCode: 'for x in [6, 12, 16]:\n    print(f"x={x} ({bin(x)}) -> lowest set bit = {x & -x}")',
    solutionOutput: 'x=6 (0b110) -> lowest set bit = 2\nx=12 (0b1100) -> lowest set bit = 4\nx=16 (0b10000) -> lowest set bit = 16',
    keyTakeaway: 'Use 1-based indices in Fenwick Trees because `0 & -0 == 0` would stall loops.',
  },
];

export async function getConceptOfTheDay(input: {
  date?: string;
  viewerKey?: string;
  skipAi?: boolean;
}): Promise<PublicDailyConcept> {
  loadDailyStoreIfNeeded();
  const dateStr = input.date || getTodayUtcDate();
  let stored = inMemoryConcepts.get(dateStr);

  if (!stored) {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    const canUseGemini =
      Boolean(apiKey) && apiKey !== 'MY_GEMINI_API_KEY' && !isTestMode() && !input.skipAi;

    if (canUseGemini) {
      const picked = pickCurriculumTopicForDate(dateStr);
      const guide = getTopicGuide(picked.topic, picked.subject);
      try {
        const generated = await generateConceptOfTheDayWithGemini({
          date: dateStr,
          subject: picked.subject,
          topic: picked.topic,
          referenceSummary: guide ? `${guide.summary}\n${guide.explanation[0] || ''}` : undefined,
          referenceCode: guide?.examples[0]?.code,
        });
        stored = {
          date: dateStr,
          subject: picked.subject,
          topic: picked.topic,
          ...generated,
          source: 'gemini',
          generatedAt: new Date().toISOString(),
        };
      } catch (err) {
        console.warn('[dailyConceptService] Gemini daily fallback triggered:', err);
      }
    }

    if (!stored) {
      const days = daysSinceEpoch(dateStr);
      const idx = (((days * 7 + 3) % CURATED_DAILY_CONCEPTS.length) + CURATED_DAILY_CONCEPTS.length) %
        CURATED_DAILY_CONCEPTS.length;
      const picked = CURATED_DAILY_CONCEPTS[idx];
      stored = {
        date: dateStr,
        ...picked,
        source: 'curriculum',
        generatedAt: new Date().toISOString(),
      };
    }

    inMemoryConcepts.set(dateStr, stored);
    persistDailyStore();
  }

  return toPublicDailyConcept(stored, input.viewerKey);
}

export async function submitConceptOfTheDay(input: {
  date?: string;
  selectedIndex: number;
  viewerKey?: string;
  learnerName?: string;
}): Promise<PublicDailyConcept> {
  loadDailyStoreIfNeeded();
  const dateStr = input.date || getTodayUtcDate();
  await getConceptOfTheDay({ date: dateStr, viewerKey: input.viewerKey });
  const stored = inMemoryConcepts.get(dateStr)!;

  const isCorrect = input.selectedIndex === stored.correctIndex;
  const completionKey = `${dateStr}::${input.viewerKey || 'guest'}`;
  const completion: DailyConceptCompletionRecord = {
    selectedIndex: input.selectedIndex,
    isCorrect,
    learnerName: input.learnerName || 'Python Learner',
    completedAt: new Date().toISOString(),
  };
  inMemoryCompletions.set(completionKey, completion);
  persistDailyStore();

  return toPublicDailyConcept(stored, input.viewerKey);
}

function toPublicDailyConcept(
  stored: StoredDailyConcept,
  viewerKey?: string
): PublicDailyConcept {
  const completionKey = `${stored.date}::${viewerKey || 'guest'}`;
  const completion = inMemoryCompletions.get(completionKey) || null;

  return {
    date: stored.date,
    subject: stored.subject,
    topic: stored.topic,
    conceptTitle: stored.conceptTitle,
    source: stored.source,
    question: {
      prompt: stored.prompt,
      codeSnippet: stored.codeSnippet,
      options: stored.options,
    },
    completed: Boolean(completion),
    selectedIndex: completion ? completion.selectedIndex : null,
    isCorrect: completion ? completion.isCorrect : null,
    completedAt: completion ? completion.completedAt : null,
    learnerName: completion ? completion.learnerName : null,
    solution: completion
      ? {
          correctIndex: stored.correctIndex,
          conceptSummary: stored.conceptSummary,
          explanation: stored.explanation,
          solutionCode: stored.solutionCode,
          solutionOutput: stored.solutionOutput,
          keyTakeaway: stored.keyTakeaway,
        }
      : null,
  };
}
