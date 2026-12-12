import type { ModuleSeedSpec } from './dsaSeedTypes.ts';

export const DSA_SEED_MODULES_6_10: ModuleSeedSpec[] = [
  // ==================== MODULE 6 ====================
  {
    title: 'Comparison & Linear-Time Sorts, Stability & In-Place Properties',
    subject: '6. Sorting Algorithms',
    curriculumTopic: 'Merge Sort',
    rawContent:
      'Sorting algorithms include quadratic sorts (Bubble, Selection, Insertion Sort), O(n log n) comparison sorts (Merge Sort, Quick Sort, Heap Sort), non-comparison linear sorts (Counting, Radix, Bucket Sort), and classification by time/space complexity, stability vs instability, and in-place vs out-of-place execution.',
    summary: `Sorting organizes data to unlock O(log n) binary search, duplicate detection, interval merging, and greedy scheduling. Elementary O(n²) algorithms matter conceptually: Insertion Sort runs in O(n) on nearly sorted data and powers small-run sorting inside Python's Timsort, Selection Sort performs the fewest O(n) swaps, and Bubble Sort can stop early on sorted flags.

Divide-and-conquer and heap algorithms achieve O(n log n): Merge Sort guarantees worst-case O(n log n) and stability using O(n) auxiliary space; Quick Sort is blazingly fast in-place on average (with randomized pivots avoiding O(n²) sorted inputs); and Heap Sort achieves strict O(n log n) worst-case with O(1) extra space, albeit unstably.

When keys carry small bounded integers (\`Counting Sort\`, \`O(n + k)\`), fixed digit widths (\`Radix Sort\`, \`O(d * (n + b))\` via stable LSD Counting Sort), or uniform floats (\`Bucket Sort\`), breaking the Ω(n log n) comparison lower bound achieves linear runtime.`,
    codeExample: `# Merge Sort (Stable O(n log n)) & Counting Sort (O(n + k))
def merge_sort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:   # <= preserves stability!
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    out.extend(left[i:]); out.extend(right[j:])
    return out

def counting_sort_stable(arr: list[int]) -> list[int]:
    if not arr: return []
    lo, hi = min(arr), max(arr)
    k = hi - lo + 1
    cnt = [0] * k
    for x in arr: cnt[x - lo] += 1
    for i in range(1, k): cnt[i] += cnt[i - 1]
    out = [0] * len(arr)
    for x in reversed(arr):       # reversed preserves stability!
        cnt[x - lo] -= 1
        out[cnt[x - lo]] = x
    return out

print(merge_sort([5, 2, 9, 1, 5, 6]))
print(counting_sort_stable([4, -1, 2, -1, 0]))`,
    keyConcepts: [
      {
        term: 'Stable vs Unstable Sorting',
        definition: 'A stable sort preserves the original relative order of equal-valued elements—essential for multi-key sorts and Radix Sort.',
        example: 'Merge Sort, Insertion Sort, Bubble Sort, Counting Sort, and Python Timsort (`sort`/`sorted`) are stable; Selection, Quick, and Heap Sort are unstable.',
        codeSnippet: 'if left[i] <= right[j]: out.append(left[i])  # <= ensures stability',
      },
      {
        term: 'Randomized Quick Sort Pivot',
        definition: 'Deterministic first/last pivots degrade to O(n²) on already sorted or reverse-sorted arrays; choosing a random pivot guarantees O(n log n) expected time.',
        example: 'Dutch National Flag 3-way partition handles duplicate-heavy arrays fast.',
        codeSnippet: 'p = arr[random.randint(lo, hi)]',
      },
      {
        term: 'Non-Comparison Lower-Bound Bypass',
        definition: 'Comparison sorts must perform Ω(n log n) swaps; Counting, Radix, and Bucket Sort use key arithmetic directly for O(n) scaling when domains are constrained.',
        example: 'Radix Sort sorts n 32-bit ints in base 256 in 4 counting passes.',
        codeSnippet: 'digit = (x // exp) % 10',
      },
    ],
    takeaways: [
      'Python built-in `sorted()` / `list.sort()` runs Timsort (hybrid Merge + Insertion Sort): O(n log n) worst, O(n) nearly sorted, and strictly STABLE.',
      'In Counting Sort, walk the input backward (`reversed(arr)`) using cumulative positions to guarantee stability.',
      'Never use Counting Sort when `max(arr) - min(arr)` is 10⁹—memory explodes.',
    ],
    workedExamples: [
      {
        title: 'Randomized 3-Way Quick Sort (`<, ==, >` Pivot)',
        code: `import random\ndef qsort3(arr):\n    if len(arr) <= 1: return arr\n    p = random.choice(arr)\n    lt = [x for x in arr if x < p]\n    eq = [x for x in arr if x == p]\n    gt = [x for x in arr if x > p]\n    return qsort3(lt) + eq + qsort3(gt)\nprint(qsort3([3, 1, 4, 1, 5, 9, 2, 6, 5]))`,
        output: `[1, 1, 2, 3, 4, 5, 5, 6, 9]`,
        explanation: '3-way partitioning skips equal pivots on recursion, preventing O(n²) even if all inputs are duplicates.',
      },
      {
        title: 'Insertion Sort Running Linearly on Nearly Sorted Arrays',
        code: `def insertion_sort(arr):\n    for i in range(1, len(arr)):\n        key, j = arr[i], i - 1\n        while j >= 0 and arr[j] > key:\n            arr[j + 1] = arr[j]; j -= 1\n        arr[j + 1] = key\n    return arr\nprint(insertion_sort([12, 11, 13, 5, 6]))`,
        output: `[5, 6, 11, 12, 13]`,
        explanation: 'Shifting elements avoids swap triplets and skips inner loop completely on sorted neighbors.',
      },
      {
        title: 'Counting Sort Prefix-Count Radix Digit Pass',
        code: `def radix_pass(arr, exp):\n    cnt, out = [0] * 10, [0] * len(arr)\n    for x in arr: cnt[(x // exp) % 10] += 1\n    for i in range(1, 10): cnt[i] += cnt[i - 1]\n    for x in reversed(arr):\n        d = (x // exp) % 10; cnt[d] -= 1; out[cnt[d]] = x\n    return out\nprint(radix_pass([170, 45, 75, 90, 2], 1))`,
        output: `[170, 90, 2, 45, 75]`,
        explanation: 'Stable LSD digit pass preserves order among items with equal ones-digit (`45` before `75`).',
      },
    ],
    exampleQuestions: [
      {
        question: 'Which standard sorting algorithms have O(n log n) worst-case time AND O(1) auxiliary space?',
        code: '# Compare Merge, Quick, Heap, Counting Sort',
        answer: 'Heap Sort',
        explanation: 'Merge Sort needs O(n) buffer; Quick Sort degrades to O(n²) worst case (plus O(log n)/O(n) stack); Heap Sort runs strictly in-place O(1) space in O(n log n) worst time.',
      },
      {
        question: 'Why must Radix Sort execute Counting Sort from Least Significant Digit (LSD) to Most Significant Digit (MSD) stably?',
        code: '# Sort [25, 19] on 10s digit',
        answer: 'So ties on higher digits retain the already-sorted ordering from lower digits.',
        explanation: 'An unstable inner pass would scramble lower-digit ties and break final order.',
      },
      {
        question: 'Why is `if left[i] <= right[j]` (with `<=`) important inside Merge Sort?',
        code: 'if left[i] <= right[j]: out.append(left[i])',
        answer: 'Strict `<` would pull right-half ties before left-half ties, destroying stability.',
        explanation: 'Picking `left` first on ties guarantees stability.',
      },
    ],
    flashcards: [
      {
        front: 'Find the stability bug in this Merge Sort comparison:\n\n```python\nif left[i] < right[j]:\n    out.append(left[i]); i += 1\nelse:\n    out.append(right[j]); j += 1\n```',
        back: 'Stability Bug: Strict `<` picks `right[j]` before `left[i]` when keys match, making Merge Sort UNSTABLE!\n\nUse `<=`:\n```python\nif left[i] <= right[j]: ...\n```',
      },
      {
        front: 'Find the O(n²) worst-case flaw in this Quick Sort pivot:\n\n```python\ndef quicksort(arr):\n    pivot = arr[0]  # deterministic first element\n    ...\n```',
        back: 'Performance Bug: On sorted/reverse-sorted arrays, `arr[0]` gives `0 | n - 1` partitions -> `O(n²)` time AND `RecursionError`!\n\nFix by choosing a randomized pivot (`random.choice(arr)`).',
      },
      {
        front: 'Find the Radix Sort stability error in this loop direction:\n\n```python\nfor x in arr:  # forward iteration after prefix sums!\n    d = (x // exp) % 10; cnt[d] -= 1; out[cnt[d]] = x\n```',
        back: 'Bug: Placing items forward while decrementing `cnt[d]` reverses equal-digit items, breaking Radix Sort stability completely!\n\nIterate backward: `for x in reversed(arr):`.',
      },
      {
        front: 'Find the failure case in this Counting Sort allocation:\n\n```python\ncnt = [0] * (max(arr) + 1)\nfor x in arr: cnt[x] += 1  # arr = [-5, 2, -1]\n```',
        back: 'Bug: Negative values write to negative end indices (`cnt[-5]`), scrambling counts or raising `IndexError`!\n\nShift indices by `lo = min(arr)` (`x - lo`).',
      },
      {
        front: 'Find the missing cleanup bug in this Merge loop:\n\n```python\nwhile i < len(left) and j < len(right):\n    ...\nreturn out  # Forgot remaining slice of left or right!\n```',
        back: 'Bug: Drops remaining sorted tail elements from whichever half didn’t finish first.\n\nFix:\n```python\nout.extend(left[i:]); out.extend(right[j:])\nreturn out\n```',
      },
      {
        front: 'Find the error in this `list.sort()` assignment:\n\n```python\nsorted_nums = nums.sort()\nprint(sorted_nums[0])\n```',
        back: 'Error: `TypeError: \'NoneType\' object is not subscriptable`—`list.sort()` mutates in-place and returns `None`!\n\nUse `sorted_nums = sorted(nums)` or index `nums[0]` after `nums.sort()`.',
      },
      {
        front: 'Find the mistake in Selection Sort swap logic:\n\n```python\nfor i in range(len(arr)):\n    for j in range(i + 1, len(arr)):\n        if arr[j] < arr[i]:\n            arr[i], arr[j] = arr[j], arr[i]\n```',
        back: 'Analysis Bug: Swapping on every comparison runs O(n²) swaps (like Exchange Sort) instead of Selection Sort’s O(n) swaps.\n\nTrack `min_idx` across the inner loop and swap ONLY ONCE after the inner loop!',
      },
      {
        front: 'Find the O(n log n) sorting failure on custom uncomparable dicts:\n\n```python\nitems = [{"k": 2}, {"k": 1}]\nitems.sort()\n```',
        back: 'Error: `TypeError: \'<\' not supported between instances of \'dict\' and \'dict\'`.\n\nPass a sort key:\n```python\nitems.sort(key=lambda d: d["k"])\n```',
      },
      {
        front: 'Find the stability error in ascending Heap Sort claim:\n\n```python\n# Developer comment: "Heap Sort preserves original order on equal tuples"\n```',
        back: 'Misconception: Heap Sort performs long-range root swaps across subtrees, making it **UNSTABLE**.',
      },
      {
        front: 'Find the Bubble Sort inefficiency on already-sorted input:\n\n```python\nfor i in range(n):\n    for j in range(0, n - i - 1):\n        if arr[j] > arr[j + 1]: arr[j], arr[j+1] = arr[j+1], arr[j]\n```',
        back: 'Performance Bug: Without tracking a `swapped = False` flag per pass to break early, Bubble Sort runs `O(n²)` even on sorted arrays instead of `Ω(n)`.',
      },
    ],
    quizQuestions: [
      {
        prompt: 'Which sorting algorithm is strictly UNSTABLE among the options below?',
        codeSnippet: '# Relative order of equal keys preserved?',
        options: ['Merge Sort', 'Insertion Sort', 'Counting Sort (reversed pass)', 'Quick Sort (Lomuto/Hoare)', 'Timsort (Python sorted())'],
        correctIndex: 3,
        explanation: 'Standard in-place Quick Sort swaps distant elements across pivots, violating stability.',
      },
      {
        prompt: 'What is the BEST-CASE time complexity of Insertion Sort on an already sorted array of size `n`?',
        codeSnippet: 'while j >= 0 and arr[j] > key: ...',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
        correctIndex: 2,
        explanation: 'The `while` check fails immediately at every index `i`, completing in `n - 1` checks -> `O(n)`.',
      },
      {
        prompt: 'Why should Counting Sort NOT be used to sort `[1, 10**9]` (2 integers)?',
        codeSnippet: 'cnt = [0] * (max(arr) + 1)',
        options: [
          'Counting Sort only works on floats',
          'Counting Sort allocates an array of length `k = max - min + 1 = 10^9`, causing MemoryError / TLE',
          'Counting Sort cannot sort duplicates',
          'Counting Sort takes O(n² log n)',
          'Counting Sort modifies tuple immutability',
        ],
        correctIndex: 1,
        explanation: 'Counting Sort scales as `O(n + k)`, so a huge key span `k` overwhelms small `n`.',
      },
      {
        prompt: 'What sorting algorithm does Python’s built-in `sorted()` / `.sort()` use under the hood?',
        codeSnippet: 'nums.sort()',
        options: ['Pure Quick Sort', 'Heap Sort', 'Timsort (adaptive Merge + Insertion Sort)', 'Radix Sort', 'Shell Sort'],
        correctIndex: 2,
        explanation: 'Timsort combines Merge Sort with Insertion Sort on small natural runs and guarantees `O(n log n)` worst-case and stability.',
      },
      {
        prompt: 'Which sorting algorithm guarantees BOTH `O(n log n)` worst-case time AND `O(1)` auxiliary space?',
        codeSnippet: '# Strict worst-case time & space bounds',
        options: ['Merge Sort', 'Heap Sort', 'Quick Sort', 'Counting Sort', 'Bucket Sort'],
        correctIndex: 1,
        explanation: 'Heap Sort builds a max-heap in-place and extracts items into the back in `O(n log n)` time and `O(1)` space.',
      },
    ],
  },

  // ==================== MODULE 7 ====================
  {
    title: 'Hash Functions, Collisions, Sets/Dicts & O(n) Hashing Patterns',
    subject: '7. Hashing',
    curriculumTopic: 'Two Sum',
    rawContent:
      'Hashing covers hash functions, open-addressing/chaining hash tables, hash collision handling, Python sets and dictionaries, frequency counting (`Counter`, `defaultdict`), Two Sum, Group Anagrams, Subarray Sum Equals K (prefix sum + hash map), Longest Consecutive Sequence (O(n) start-check), and First Non-Repeating Character.',
    summary: `Hashing trades modest auxiliary space for expected O(1) insertions, lookups, and deletions by mapping keys via deterministic hash functions into compact table buckets. Collisions (two distinct keys sharing one bucket) are resolved via Separate Chaining (buckets) or Open Addressing (probing slots—used inside Python's compact dicts and sets).

Python requires hashed keys to be immutable (\`int\`, \`str\`, \`tuple\` of hashables) so a key's bucket location never changes after insertion (\`a == b\` always implies \`hash(a) == hash(b)\`). Mastering \`dict\`, \`set\`, \`collections.Counter\`, and \`defaultdict\` turns quadratic O(n²) interview problems directly into single-pass linear algorithms.

Iconic hashing patterns include complement lookups (\`Two Sum\`), canonical frequency/sorted keys (\`Group Anagrams\`), prefix-sum difference counting (\`Subarray Sum Equals K\` handling negatives cleanly), and start-of-streak filtering (\`Longest Consecutive Sequence\`, checking \`(x - 1) not in num_set\` for strict O(n) total work!).`,
    codeExample: `# Group Anagrams, Subarray Sum Equals K & Longest Consecutive Sequence
from collections import defaultdict, Counter

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for w in strs:
        cnt = [0] * 26
        for ch in w: cnt[ord(ch) - 97] += 1
        groups[tuple(cnt)].append(w)
    return list(groups.values())

def subarray_sum_k(nums: list[int], k: int) -> int:
    seen = Counter({0: 1})
    pref = ans = 0
    for x in nums:
        pref += x
        ans += seen[pref - k]
        seen[pref] += 1
    return ans

def longest_consecutive(nums: list[int]) -> int:
    s, best = set(nums), 0
    for x in s:
        if x - 1 not in s:
            y = x
            while y in s: y += 1
            best = max(best, y - x)
    return best

print("Group:", group_anagrams(["eat","tea","tan","ate","nat","bat"]))
print("SubarraySum=7:", subarray_sum_k([3, 4, 7, 2, -3, 1, 4, 2], 7))
print("LongestSeq:", longest_consecutive([100, 4, 200, 1, 3, 2]))`,
    keyConcepts: [
      {
        term: 'Prefix Sum + Hash Map (`pref - k`)',
        definition: 'Record how many earlier prefixes equal `pref - k` before inserting current `pref` so subarrays with negatives or zeros still run in O(n).',
        example: 'Initialize `{0: 1}` to count subarrays starting directly at index 0.',
        codeSnippet: 'seen = Counter({0: 1}); ans += seen[pref - k]',
      },
      {
        term: 'Sequence-Start Filter (`x - 1 not in s`)',
        definition: 'In Longest Consecutive Sequence, only count upward from values whose predecessor is missing, touching each item at most twice -> O(n).',
        example: 'Iterate over `set(nums)` (not raw `nums`) so duplicates aren’t re-evaluated.',
        codeSnippet: 'for x in num_set:\n    if x - 1 not in num_set: ...',
      },
      {
        term: 'Immutable Tuple Keys (`Group Anagrams`)',
        definition: 'Lists cannot be dict keys; converting a 26-count array to `tuple(cnt)` gives an O(L) hash key without O(L log L) sorting.',
        example: '`tuple(cnt)` distinguishes `"aab"` vs `"abb"` cleanly.',
        codeSnippet: 'groups[tuple(cnt)].append(word)',
      },
    ],
    takeaways: [
      'Always seed `prefix_counts = Counter({0: 1})` in `Subarray Sum Equals K`!',
      'In `Two Sum` using a single pass, check `target - x in seen` BEFORE inserting `seen[x] = i` so an index isn’t paired with itself.',
      'Convert lists to sets (`set(nums)`) before repeated `in` checks to avoid `O(n²)` scans.',
    ],
    workedExamples: [
      {
        title: 'One-Pass Hash Map Two Sum',
        code: `def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        need = target - x\n        if need in seen: return [seen[need], i]\n        seen[x] = i\n    return []\nprint(two_sum([2, 7, 11, 15], 9))`,
        output: `[0, 1]`,
        explanation: 'Single pass checks stored complements prior to inserting index `i`.',
      },
      {
        title: 'First Non-Repeating Character (`O(n)`)',
        code: `from collections import Counter\ndef first_uniq_char(s: str) -> int:\n    cnt = Counter(s)\n    for i, ch in enumerate(s):\n        if cnt[ch] == 1: return i\n    return -1\nprint(first_uniq_char("loveleetcode"))`,
        output: `2`,
        explanation: 'Two O(n) scans locate earliest character with count 1 (`"v"` at index 2).',
      },
      {
        title: 'Handling Negative Numbers Safely in Subarray Sum Equals K',
        code: `nums, k = [1, -1, 0], 0\nfrom collections import Counter\nseen, pref, ans = Counter({0: 1}), 0, 0\nfor x in nums:\n    pref += x; ans += seen[pref - k]; seen[pref] += 1\nprint("Zero-sum subarrays:", ans)`,
        output: `Zero-sum subarrays: 3`,
        explanation: 'Sliding windows fail on `-1` and `0`, whereas prefix hash counting finds `[1,-1]`, `[0]`, `[1,-1,0]` accurately.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does Two Sum check `target - x in seen` BEFORE executing `seen[x] = i`?',
        code: 'nums = [3, 4], target = 6',
        answer: 'Putting `seen[3] = 0` first would falsely pair index `0` with itself (`3 + 3 = 6`), returning `[0, 0]`.',
        explanation: 'Checking before insertion enforces distinct indices `i != j`.',
      },
      {
        question: 'Why does iterating `for x in nums:` instead of `for x in num_set:` degrade Longest Consecutive Sequence?',
        code: 'nums = [1] * 50000 + list(range(2, 1000))',
        answer: 'Repeating `[1]` 50,000 times re-walks `1..999` 50,000 times -> `O(n²)` TLE!',
        explanation: 'Iterating `for x in num_set:` tests each distinct start once in `O(n)`.',
      },
      {
        question: 'Why can’t a Sliding Window replace Hashing in `Subarray Sum Equals K` for arbitrary signed integers?',
        code: 'nums = [3, 4, -7, 1, 3, 3], k = 7',
        answer: 'Negative numbers make window sum non-monotonic—shrinking or expanding does not predictably decrease/increase sum.',
        explanation: 'Prefix-sum frequency maps handle negatives seamlessly in `O(n)`.',
      },
    ],
    flashcards: [
      {
        front: 'Find the bug in this `Subarray Sum Equals K` initializer:\n\n```python\nseen = Counter()  # Forgot {0: 1}!\npref = ans = 0\nfor x in [3, 4]:\n    pref += x; ans += seen[pref - 7]; seen[pref] += 1\n```',
        back: 'Bug: Missing `seen[0] = 1` ignores subarrays starting at index `0` (`[3, 4]` gives `pref = 7`, `pref - 7 = 0`).\n\nFix:\n```python\nseen = Counter({0: 1})\n```',
      },
      {
        front: 'Find the bug in this `Two Sum` insertion order:\n\n```python\nseen = {x: i for i, x in enumerate(nums)}\nfor i, x in enumerate(nums):\n    if target - x in seen: return [i, seen[target - x]]\n```',
        back: 'Bug: For `nums = [3, 2], target = 6`, `seen[6 - 3]` matches index `0` with ITSELF (`[0, 0]`)!\n\nCheck `seen[target - x] != i` or insert lazily inside a single pass.',
      },
      {
        front: 'Find the complexity trap in this `Longest Consecutive Sequence`:\n\n```python\ns = set(nums)\nfor x in nums:  # raw list instead of s!\n    if x - 1 not in s:\n        ...\n```',
        back: 'Performance Bug: Duplicate start values inside `nums` re-scan the entire streak -> `O(n²)`!\n\nLoop over the deduplicated set: `for x in s:`.',
      },
      {
        front: 'Find the TypeError in this `Group Anagrams` key:\n\n```python\ncnt = [0] * 26\ngroups[cnt].append(word)\n```',
        back: 'Error: `TypeError: unhashable type: \'list\'`.\n\nConvert to an immutable tuple first:\n```python\ngroups[tuple(cnt)].append(word)\n```',
      },
      {
        front: 'Find the bug in updating `seen[pref]` BEFORE querying in `Subarray Sum Equals K` (`k = 0`):\n\n```python\nseen[pref] += 1\nans += seen[pref - k]\n```',
        back: 'Bug: When `k == 0`, updating `seen[pref]` first lets every single element match ITSELF as a phantom empty subarray!\n\nAlways query `ans += seen[pref - k]` BEFORE `seen[pref] += 1`.',
      },
      {
        front: 'Find the bug in iterating `defaultdict` inside a read loop:\n\n```python\nfrom collections import defaultdict\ncounts = defaultdict(int)\n# ... query unseen keys in loop: if counts[q] > 0 ...\n```',
        back: 'Memory Bug: Accessing `counts[q]` on a `defaultdict` silently INSERTS `q: 0` into the dictionary, bloating memory!\n\nUse `counts.get(q, 0)` or `Counter` (`cnt[q]` returns `0` without inserting!).',
      },
      {
        front: 'Find the error in modifying a `set` or `dict` while iterating over it:\n\n```python\nfor k in freq:\n    if freq[k] == 0: del freq[k]\n```',
        back: 'Error: `RuntimeError: dictionary changed size during iteration`.\n\nFix by iterating over a snapshot `list(freq.keys())` or rebuilding with comprehension.',
      },
      {
        front: 'Find the custom-class hashing bug:\n\n```python\nclass Point:\n    def __init__(self, x, y): self.x, self.y = x, y\n    def __eq__(self, o): return (self.x, self.y) == (o.x, o.y)\ns = {Point(1, 2)}\n```',
        back: 'Error: `TypeError: unhashable type: \'Point\'`—defining `__eq__` without `__hash__` sets `__hash__ = None` in Python!\n\nImplement `__hash__(self): return hash((self.x, self.y))` or use `@dataclass(frozen=True)`.',
      },
      {
        front: 'Find the false-positive bug in this custom hash equality contract:\n\n```python\nclass BadKey:\n    def __eq__(self, o): return self.val.lower() == o.val.lower()\n    def __hash__(self): return hash(self.val)  # case-sensitive hash!\n```',
        back: 'Contract Violation: `BadKey("a") == BadKey("A")` is `True`, yet their hashes differ -> dict lookups miss!\n\nNormalize inside `__hash__` too: `hash(self.val.lower())`.',
      },
      {
        front: 'Find the order bug in Python `set` vs `dict` expectations:\n\n```python\nseen = list(set([3, 1, 2, 1]))\nprint(seen)  # Assumed guaranteed [3, 1, 2] insertion order\n```',
        back: 'Bug: Python `dict` preserves insertion order (3.7+), whereas `set` does NOT guarantee insertion order!\n\nUse `list(dict.fromkeys(arr))` to deduplicate preserving exact order in `O(n)`.',
      },
    ],
    quizQuestions: [
      {
        prompt: 'Why is `dict` preferred over `set` in `Subarray Sum Equals K`?',
        codeSnippet: 'seen[pref] += 1; ans += seen[pref - k]',
        options: [
          'Sets only support integers < 100',
          'Because negative/zero numbers allow multiple prefixes to hit the SAME sum, so we must count frequencies rather than boolean existence',
          'Dictionaries hash faster than sets because sets lack buckets',
          'Sets raise KeyError on negative numbers',
          'Prefix sums are floats which cannot go into sets',
        ],
        correctIndex: 1,
        explanation: 'With array `[1, -1, 1, -1]`, prefix sum `0` occurs 3 times; a Counter records exact multiplicity.',
      },
      {
        prompt: 'What is printed by checking `BadDict` lookup when `__eq__` ignores case and `__hash__` matches lowercase?',
        codeSnippet: 's = set([1, 2, 2, 3])\nprint(len(s), (1, [2]) in s)',
        options: ['3 False', '4 False', 'TypeError: unhashable type: \'list\'', '3 True', 'KeyError'],
        correctIndex: 2,
        explanation: 'Tuple `(1, [2])` contains an unhashable inner `list`, so hashing raises `TypeError` immediately on lookup `in s`!',
      },
      {
        prompt: 'What is the time complexity of `longest_consecutive(nums)` (`if x - 1 not in s:`) over a hash set?',
        codeSnippet: 'for x in s:\n    if x - 1 not in s:\n        while y in s: y += 1',
        options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(n * max(nums))', 'O(1)'],
        correctIndex: 2,
        explanation: 'Only streak heads enter the `while` loop, so each element in `s` is visited at most twice -> strict `O(n)` average time.',
      },
      {
        prompt: 'Which structure preserves original insertion order AND deduplicates an array `[5, 2, 5, 1]` in `O(n)`?',
        codeSnippet: '# Order-preserving deduplication in Python 3.7+',
        options: [
          'list(set(arr))',
          'list(dict.fromkeys(arr))',
          'sorted(set(arr))',
          'tuple(set(arr))',
          'heapq.heapify(arr)',
        ],
        correctIndex: 1,
        explanation: '`dict.fromkeys(arr)` inserts unique keys while retaining exact first-seen order in O(n).',
      },
      {
        prompt: 'In Separate Chaining with `n` items across `M` buckets (`alpha = n / M` load factor), what is the expected lookup time when `M = Theta(n)`?',
        codeSnippet: '# Average chain length alpha = n / M',
        options: ['O(1)', 'O(log n)', 'O(sqrt(n))', 'O(n)', 'O(n log n)'],
        correctIndex: 0,
        explanation: 'Maintaining constant load factor via dynamic resizing keeps expected chain probing O(1).',
      },
    ],
  },

  // ==================== MODULE 8 ====================
  {
    title: 'Opposite, Same-Direction, Fast/Slow Pointers & Sliding Windows',
    subject: '8. Two Pointers and Sliding Window',
    curriculumTopic: 'Opposite direction pointers',
    rawContent:
      'Two Pointers (opposite direction, same direction, fast/slow pointers, Pair Sum, Three Sum, Container With Most Water, Remove Duplicates from Sorted Array) and Sliding Window (fixed-size window, variable-size window, Maximum Sum Subarray, Maximum Average Subarray, Longest Substring Without Repeating Characters, Minimum Window Substring, Permutation in String).',
    summary: `Two Pointers and Sliding Window replace O(n²) brute-force nested pair/subarray scans with clean single-pass O(n) pointer sweeps whenever indices or window aggregates move monotonically.

Three Two-Pointer topologies solve nearly all sequence problems: (1) opposite-direction converging pointers \`(l, r)\` for Sorted Pair Sum, Three Sum (outer fixed anchor + inner converging 2-pointer), and Container With Most Water (always advance the shorter wall); (2) same-direction read/write pointers \`(slow, fast)\` for in-place compaction (\`Remove Duplicates\`); and (3) variable-speed Floyd tortoise-and-hare pointers for cycle/duplicate detection in O(1) space.

Sliding Windows extend same-direction pointers over contiguous spans: Fixed-size windows (\`width == k\`) track rolling totals (\`Max Sum/Average Subarray\`) or 26-letter frequency matches (\`Permutation in String\`), while Variable-size windows expand right and contract left (\`while valid:\` or \`while invalid:\`) to optimize Longest Unique Substring and Minimum Window Substring in O(n) total pointer moves.`,
    codeExample: `# Three Sum (O(n^2)) & Minimum Window Substring (O(|s| + |t|))
from collections import Counter

def three_sum(nums: list[int]) -> list[list[int]]:
    nums.sort()
    res = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]: continue
        if nums[i] > 0: break
        l, r = i + 1, len(nums) - 1
        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total < 0: l += 1
            elif total > 0: r -= 1
            else:
                res.append([nums[i], nums[l], nums[r]])
                l += 1; r -= 1
                while l < r and nums[l] == nums[l - 1]: l += 1
                while l < r and nums[r] == nums[r + 1]: r -= 1
    return res

def min_window(s: str, t: str) -> str:
    need = Counter(t); missing = len(need); have = Counter()
    l = 0; best = (float("inf"), 0, 0)
    for r, ch in enumerate(s):
        have[ch] += 1
        if ch in need and have[ch] == need[ch]: missing -= 1
        while missing == 0:
            if r - l + 1 < best[0]: best = (r - l + 1, l, r + 1)
            out = s[l]; have[out] -= 1
            if out in need and have[out] < need[out]: missing += 1
            l += 1
    return "" if best[0] == float("inf") else s[best[1]:best[2]]

print("3Sum:", three_sum([-1, 0, 1, 2, -1, -4]))
print("MinWin:", min_window("ADOBECODEBANC", "ABC"))`,
    keyConcepts: [
      {
        term: 'Advancing the Shorter Wall (`Container With Most Water`)',
        definition: 'Area = `(r - l) * min(h[l], h[r])`. Moving the taller wall can ONLY shrink width without raising `min` height, so ALWAYS advance the shorter wall!',
        example: 'Strict O(n) scan over `[1, 8, 6, 2, 5, 4, 8, 3, 7]` yields `49`.',
        codeSnippet: 'if h[l] < h[r]: l += 1\nelse: r -= 1',
      },
      {
        term: 'Three Sum Duplicate Deduplication',
        definition: 'Sort first, skip duplicate outer `i` (`nums[i] == nums[i-1]`), AND skip duplicate inner `l`/`r` after finding a valid triplet.',
        example: 'Produces strictly unique triplets without expensive set hashing.',
        codeSnippet: 'while l < r and nums[l] == nums[l - 1]: l += 1',
      },
      {
        term: 'Sliding Window Shrink Condition (`while missing == 0`)',
        definition: 'To minimize a window satisfying a target (`Min Window Substring`), shrink while VALID; to maximize an invalid-bounded window (`Unique Chars`), shrink while INVALID.',
        example: 'Track `missing = len(need)` unique char thresholds for O(1) window validity checks.',
        codeSnippet: 'if ch in need and have[ch] == need[ch]: missing -= 1',
      },
    ],
    takeaways: [
      'Even with a `while` inside `for r`, Sliding Window runs in O(n) whenever `l` and `r` never move backward.',
      'Sliding Window requires monotonic window properties (non-negative inputs for sums, or exact char counts).',
      'In `Permutation in String`, track `matches == 26` incrementally for O(1) window checks.',
    ],
    workedExamples: [
      {
        title: 'Container With Most Water (`O(n)`, `O(1)` Space)',
        code: `def max_area(h):\n    l, r, best = 0, len(h) - 1, 0\n    while l < r:\n        best = max(best, (r - l) * min(h[l], h[r]))\n        if h[l] < h[r]: l += 1\n        else: r -= 1\n    return best\nprint(max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]))`,
        output: `49`,
        explanation: 'Walls `8` (idx 1) and `7` (idx 8) yield `7 * 7 = 49`.',
      },
      {
        title: 'Fixed-Size Window: Permutation in String',
        code: `from collections import Counter\ndef check_inclusion(s1: str, s2: str) -> bool:\n    k = len(s1)\n    if k > len(s2): return False\n    need, win = Counter(s1), Counter(s2[:k])\n    if win == need: return True\n    for r in range(k, len(s2)):\n        win[s2[r]] += 1\n        out = s2[r - k]; win[out] -= 1\n        if win[out] == 0: del win[out]\n        if win == need: return True\n    return False\nprint(check_inclusion("ab", "eidbaooo"))`,
        output: `True`,
        explanation: 'Deleting zeroed keys ensures `Counter` equality ignores zero entries.',
      },
      {
        title: 'Maximum Average Subarray of Length k',
        code: `def find_max_average(nums, k):\n    win = sum(nums[:k]); best = win\n    for i in range(k, len(nums)):\n        win += nums[i] - nums[i - k]\n        best = max(best, win)\n    return best / k\nprint(find_max_average([1, 12, -5, -6, 50, 3], 4))`,
        output: `12.75`,
        explanation: 'Window `[12, -5, -6, 50]` sums to `51` -> `51 / 4 = 12.75`.',
      },
    ],
    exampleQuestions: [
      {
        question: 'In `Minimum Window Substring`, why track `missing = len(need)` (distinct chars) instead of `len(t)`?',
        code: '# Suppose t = "AA" -> need = {"A": 2}, len(need) = 1',
        answer: '`have["A"]` transitions across threshold `== need["A"]` cleanly without undercounting extra surplus `"A"`s.',
        explanation: 'Threshold hits once when `"A"` reaches count `2` and unlocks once when dropping from `2` to `1`.',
      },
      {
        question: 'Why does Floyd Fast/Slow pointer find duplicates in `[1..n]` read-only array (`Find the Duplicate Number`)?',
        code: '# Treat values as next pointers: idx -> nums[idx]',
        answer: 'Two indices pointing to duplicate value `d` force a rho-shaped cycle whose entry node equals `d`.',
        explanation: 'Phase 1 meets in cycle; Phase 2 from index `0` locates `d` in `O(n)` time and `O(1)` space.',
      },
      {
        question: 'In `Three Sum`, why can we `break` early when `nums[i] > 0`?',
        code: 'if nums[i] > 0: break',
        answer: 'Since `nums` is sorted ascending, `l` and `r` after `i` are also positive, so sum can never drop to `0`.',
        explanation: 'Early break skips all remaining positive anchors safely.',
      },
    ],
    flashcards: [
      {
        front: 'Find the pointer movement bug in `Container With Most Water`:\n\n```python\nwhile l < r:\n    best = max(best, (r - l) * min(h[l], h[r]))\n    if h[l] > h[r]: l += 1  # Moves the TALLER wall!\n    else: r -= 1\n```',
        back: 'Bug: Moving the taller wall can only decrease width while capped by the shorter wall!\n\nAlways advance the SHORTER wall:\n```python\nif h[l] < h[r]: l += 1\nelse: r -= 1\n```',
      },
      {
        front: 'Find the duplicate-triplet bug in this `Three Sum`:\n\n```python\nif total == 0:\n    res.append([nums[i], nums[l], nums[r]])\n    l += 1; r -= 1  # Missing inner duplicate skip!\n```',
        back: 'Bug: Outputs repeated identical triplets like `[-1, 0, 1]` multiple times for `[-1, -1, 0, 0, 1, 1]`.\n\nFix:\n```python\nwhile l < r and nums[l] == nums[l - 1]: l += 1\nwhile l < r and nums[r] == nums[r + 1]: r -= 1\n```',
      },
      {
        front: 'Find the bug in this `Two Sum II` (sorted) pointer loop:\n\n```python\nl, r = 0, len(nums) - 1\nwhile l <= r:  # allows l == r!\n    if nums[l] + nums[r] == target: return [l + 1, r + 1]\n```',
        back: 'Bug: `while l <= r:` allows pairing index `l` with ITSELF when `2 * nums[l] == target`.\n\nUse strict `while l < r:`.',
      },
      {
        front: 'Find the bug in this `Permutation in String` Counter cleanup:\n\n```python\nwin[s2[r - k]] -= 1\nif win == need: return True  # forgot del win[ch] when 0!\n```',
        back: 'Bug: `Counter({"a": 1, "z": 0}) != Counter({"a": 1})` in Python because `==` compares keys including `0`-count entries!\n\nFix: `if win[out] == 0: del win[out]`.',
      },
      {
        front: 'Find the bug in initializing `best` in `Max Average Subarray` (`all negative`):\n\n```python\nbest = 0\nfor i in range(k, len(nums)): ...\n```',
        back: 'Bug: Fails when every subarray average is negative (e.g., `[-5], k=1`) by wrongly returning `0.0`!\n\nFix: Initialize `best = win = sum(nums[:k])`.',
      },
      {
        front: 'Find the bug in shrinking `Min Window Substring` with `>` instead of `==`:\n\n```python\nif have[ch] >= need[ch]: missing -= 1  # runs EVERY surplus time!\n```',
        back: 'Bug: Decrementing `missing` again on the 2nd, 3rd extra copy of `"A"` hits `missing == 0` BEFORE other required chars match!\n\nDecrement ONLY when hitting exact threshold `if ch in need and have[ch] == need[ch]: missing -= 1`.',
      },
      {
        front: 'Find the bug in sliding window on negative-containing sums (`Subarray Sum <= K`):\n\n```python\n# nums = [10, -5, 5], k = 5: shrinking when win_sum > k\n```',
        back: 'Logic Error: With negative values, shrinking left can INCREASE sum instead of decreasing it, breaking sliding window monotonicity!\n\nSwitch to Prefix Sums + Monotonic Queue / Hash Map.',
      },
      {
        front: 'Find the bug in `Remove Duplicates from Sorted Array II` (keep at most 2):\n\n```python\nw = 2\nfor r in range(2, len(nums)):\n    if nums[r] != nums[r - 2]: nums[w] = nums[r]; w += 1  # Compares r-2 instead of w-2!\n```',
        back: 'Bug: Must compare incoming `nums[r]` against the already-written boundary `nums[w - 2]`, NOT `nums[r - 2]` (which may have been overwritten!).\n\nFix: `if nums[r] != nums[w - 2]:`.',
      },
      {
        front: 'Find the bug in this `3Sum` outer skip:\n\n```python\nfor i in range(len(nums) - 2):\n    if nums[i] == nums[i + 1]: continue  # looks FORWARD!\n```',
        back: 'Bug: Skipping when equal to `nums[i + 1]` skips valid triplets like `[-1, -1, 2]` on the FIRST `-1`!\n\nAlways look BACKWARD (`if i > 0 and nums[i] == nums[i - 1]: continue`).',
      },
      {
        front: 'Find the IndexError in this fixed-window initialization:\n\n```python\nwin = sum(nums[:k])\nfor i in range(k, len(nums)): ...  # when nums=[], k=3 -> crash on average / edge check!\n```',
        back: 'Edge Bug: Always guard `if k <= 0 or k > len(nums):` before computing fixed-size windows.',
      },
    ],
    quizQuestions: [
      {
        prompt: 'Using Two Pointers on sorted `nums = [-4, -1, 0, 2, 5, 9]`, what does `l` or `r` do when `nums[l] + nums[r] > target`?',
        codeSnippet: 'if nums[l] + nums[r] > target: ???',
        options: [
          'Increment `l += 1`',
          'Decrement `r -= 1`',
          'Move both `l += 1; r -= 1`',
          'Reset `l = 0`',
          'Break out of the loop immediately',
        ],
        correctIndex: 1,
        explanation: 'Array is sorted ascending, so decreasing the sum requires moving the right pointer leftward (`r -= 1`).',
      },
      {
        prompt: 'Why is `Container With Most Water` strictly `O(n)` instead of `O(n²)`?',
        codeSnippet: 'while l < r: ...',
        options: [
          'Because `l` and `r` each step `n/2` on average and total steps equal `n - 1`',
          'Because it uses Binary Search inside the loop',
          'Because it sorts heights first',
          'Because it computes prefix heights in a heap',
          'Because widths stay constant',
        ],
        correctIndex: 0,
        explanation: 'Every iteration closes `r - l` by 1 until `l == r`, performing strictly `len(height) - 1` steps.',
      },
      {
        prompt: 'In `check_inclusion("abc", "bbbca")`, how does Fixed Sliding Window determine a match in `O(1)` per character step?',
        codeSnippet: '# Track matches count across 26 alphabet slots',
        options: [
          'By sorting the k-slice at each index (`O(k log k)`)',
          'By maintaining incrementally updated 26-letter frequency deltas and a `matches` counter',
          'By generating all k! permutations in a hash set',
          'By building a binary tree per window',
          'By calling KMP `k!` times',
        ],
        correctIndex: 1,
        explanation: 'Updating incoming and outgoing char slots maintains alphabet count parity in O(1) time per slide.',
      },
      {
        prompt: 'In `Minimum Window Substring`, when do we record candidate `(r - l + 1, l, r)` and advance `l`?',
        codeSnippet: '# Expand right until valid, then shrink left',
        options: [
          'Only once after `r` reaches the end of string `s`',
          'Inside the inner `while missing == 0:` loop while the current window remains valid',
          'Whenever `s[r]` is NOT in `t`',
          'Only when `r - l + 1 == len(t)`',
          'Never advance `l`—only reset `l = r`',
        ],
        correctIndex: 1,
        explanation: 'Shrinking `l` greedily while the window still covers `t` tightens every valid match to its minimal length.',
      },
      {
        prompt: 'Why is fast/slow pointer cycle detection guaranteed O(1) space?',
        codeSnippet: 'slow = slow.next; fast = fast.next.next',
        options: [
          'It caches all visited indices in a dict',
          'It uses only two pointer/index variables regardless of input length',
          'It allocates a stack equal to list length',
          'It modifies input node values to `-1`',
          'It sorts nodes first',
        ],
        correctIndex: 1,
        explanation: 'Only constant scalar variables track `slow` and `fast`.',
      },
    ],
  },

  // ==================== MODULE 9 ====================
  {
    title: 'Singly, Doubly, Circular Linked Lists & In-Place Pointer Rewiring',
    subject: '9. Linked Lists',
    curriculumTopic: 'Reversing a Linked List',
    rawContent:
      'Linked Lists cover Singly, Doubly, and Circular variants, O(1) insertion/deletion given predecessors, dummy sentinel nodes, iterative reversal, middle node (Floyd slow/fast), cycle detection & removal (Floyd Phase 1 & 2), merging sorted lists, list intersection in O(1) space, and reversing nodes in K groups.',
    summary: `Linked lists store elements across heap-allocated nodes linked via pointers, trading O(1) random array indexing for O(1) splice insertions and deletions without shifting elements. Always introduce a dummy sentinel node before \`head\` whenever the head itself can be deleted, inserted, or reordered.

Mastering pointer manipulation reduces complex interview problems to three rock-solid building blocks: (1) slow/fast pointers locating midpoints (\`middleNode\`) or cycle entries (\`Floyd's Phase 1 & 2\`) in O(n) time and O(1) extra space; (2) iterative three-pointer reversal (\`nxt = curr.next; curr.next = prev; prev = curr; curr = nxt\`) for full, partial, and K-group list flips; and (3) pointer-switching across \`A + B\` and \`B + A\` to find Y-intersections without extra memory.

For Doubly Linked Lists (LRU Cache), pairing a \`left\` and \`right\` sentinel eliminates null boundary checks completely, keeping arbitrary node removal at clean O(1) pointer updates.`,
    codeExample: `# Iterative Reversal, Floyd Cycle Entry & Two-Pointer Intersection
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reverse_list(head: ListNode | None) -> ListNode | None:
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev

def detect_cycle_start(head: ListNode | None) -> ListNode | None:
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            p = head
            while p is not slow:
                p, slow = p.next, slow.next
            return p
    return None

def get_intersection(a: ListNode | None, b: ListNode | None) -> ListNode | None:
    p, q = a, b
    while p is not q:
        p = p.next if p else b
        q = q.next if q else a
    return p`,
    keyConcepts: [
      {
        term: 'Dummy Sentinel Node',
        definition: 'Prepending `dummy = ListNode(0, head)` gives head operations a real predecessor so head edge cases vanish.',
        example: 'Merge Two Sorted Lists and Remove Nth From End both return `dummy.next`.',
        codeSnippet: 'dummy = ListNode(0, head); ... return dummy.next',
      },
      {
        term: 'Floyd Cycle Detection (`slow is fast`)',
        definition: 'Fast gains 1 node/step on slow inside a cycle; resetting one pointer to `head` and walking both at speed 1 collides right at cycle start.',
        example: 'Compare object identity (`is`), never node `.val`.',
        codeSnippet: 'while ptr is not slow: ptr, slow = ptr.next, slow.next',
      },
      {
        term: 'Safe `next` Backup Before Unlinking',
        definition: 'Always copy `nxt = curr.next` before flipping `curr.next = prev` so you don’t orphan the remaining chain.',
        example: 'Core invariant of Reversing a Linked List and Reverse K-Groups.',
        codeSnippet: 'nxt = curr.next; curr.next = prev; prev = curr; curr = nxt',
      },
    ],
    takeaways: [
      'Always use iterative pointer loops over deep recursion on 10^5-node lists to avoid Python `RecursionError`.',
      'In Merge Sort split, start `fast = head.next` so 2-node lists split `[1]` and `[2]` instead of looping infinitely.',
      'In Intersection of Two Lists, switch paths at `None` (`p.next if p else headB`) so disjoint lists meet at `None`.',
    ],
    workedExamples: [
      {
        title: 'Merge Two Sorted Linked Lists in O(1) Space',
        code: `def merge_two(l1, l2):\n    dummy = tail = ListNode()\n    while l1 and l2:\n        if l1.val <= l2.val: tail.next = l1; l1 = l1.next\n        else: tail.next = l2; l2 = l2.next\n        tail = tail.next\n    tail.next = l1 or l2\n    return dummy.next`,
        output: `Merged list head in O(n + m) time, O(1) space`,
        explanation: 'Appending `l1 or l2` splices the surviving non-empty tail in one assignment.',
      },
      {
        title: 'Remove N-th Node from End in One Pass',
        code: `def remove_nth_end(head, n):\n    dummy = ListNode(0, head)\n    slow = fast = dummy\n    for _ in range(n + 1): fast = fast.next\n    while fast: slow, fast = slow.next, fast.next\n    slow.next = slow.next.next\n    return dummy.next`,
        output: `Deleted target predecessor-to-next link`,
        explanation: 'Maintaining an `n + 1` lead puts `slow` directly before the deleted node when `fast` hits `None`.',
      },
      {
        title: 'Reverse Nodes in K-Groups (`O(1)` Space)',
        code: `def reverse_k_group(head, k):\n    dummy = ListNode(0, head)\n    gp = dummy\n    while True:\n        kth = gp\n        for _ in range(k):\n            kth = kth.next\n            if not kth: return dummy.next\n        gn = kth.next; prev, curr = gn, gp.next\n        while curr is not gn:\n            nxt = curr.next; curr.next = prev; prev = curr; curr = nxt\n        tmp = gp.next; gp.next = kth; gp = tmp`,
        output: `Every k-node block reversed, remainder untouched`,
        explanation: 'Initializing `prev = gn` connects the group tail straight to the next chunk automatically.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does `Merge Sort` on a 2-node list loop forever if you split using `slow = fast = head`?',
        code: '# [1, 2] -> slow lands on node 2 -> left=[1,2], right=None!',
        answer: 'Left stays length 2 recursively forever; initialize `fast = head.next` to land on node 1.',
        explanation: '`fast = head.next` splits even length cleanly into `[1]` and `[2]`.',
      },
      {
        question: 'Why must Cycle Detection compare `slow is fast` instead of `slow.val == fast.val`?',
        code: '# List 1 -> 2 -> 1 -> None',
        answer: 'Separate acyclic nodes can share identical values; only identical memory references (`is`) prove a cycle.',
        explanation: 'Object identity checks exact pointer equality.',
      },
      {
        question: 'What happens in `Intersection` if you switch to `headB` at `p.next is None` instead of `p is None`?',
        code: '# Disjoint lists of different lengths',
        answer: 'Non-intersecting lists skip `None` and loop forever instead of meeting at `p is q is None`.',
        explanation: 'Stepping onto `None` guarantees termination after `|A| + |B|` steps.',
      },
    ],
    flashcards: [
      {
        front: 'Find the bug in this Linked List Reversal:\n\n```python\nprev, curr = None, head\nwhile curr:\n    curr.next = prev\n    prev = curr\n    curr = curr.next  # BUG!\n```',
        back: 'Bug: Overwrote `curr.next = prev` BEFORE advancing `curr`, losing the rest of the list and stepping backward onto `prev`!\n\nSave `nxt = curr.next` first:\n```python\nnxt = curr.next; curr.next = prev; prev = curr; curr = nxt\n```',
      },
      {
        front: 'Find the cycle-detection crash in this Floyd loop:\n\n```python\nwhile fast.next:\n    slow, fast = slow.next, fast.next.next\n```',
        back: 'Error: `AttributeError: \'NoneType\' object has no attribute \'next\'` when `head` is `None` or on even-length lists when `fast` reaches `None`!\n\nFix:\n```python\nwhile fast and fast.next:\n```',
      },
      {
        front: 'Find the bug in recursive list reversal:\n\n```python\ndef rev(head):\n    if not head or not head.next: return head\n    nh = rev(head.next)\n    head.next.next = head\n    return nh  # forgot head.next = None!\n```',
        back: 'Bug: Leaves a 2-node cycle between old `head` and `head.next`!\n\nFix by breaking old forward link:\n```python\nhead.next = None\nreturn nh\n```',
      },
      {
        front: 'Find the infinite-loop bug in Circular Linked List traversal:\n\n```python\ncurr = circ_head\nwhile curr:\n    visit(curr); curr = curr.next\n```',
        back: 'Bug: `curr` is never `None` in a circular list, causing an infinite loop!\n\nCheck `if curr is circ_head: break` after stepping.',
      },
      {
        front: 'Find the deletion bug when removing all nodes matching `val`:\n\n```python\nwhile curr.next:\n    if curr.next.val == target:\n        curr.next = curr.next.next\n    curr = curr.next  # runs unconditionally!\n```',
        back: 'Bug: Advancing `curr` after deletion skips checking the newly shifted `curr.next` on consecutive matches (`[6, 6]`).\n\nAdvance `curr = curr.next` inside an `else:` branch ONLY.',
      },
      {
        front: 'Find the dangling pointer bug in Doubly Linked List insertion:\n\n```python\n# Insert new between a and a.next:\na.next = new\nnew.next = a.next  # points to itself!\n```',
        back: 'Bug: Overwrote `a.next` before saving `b = a.next`!\n\nFix:\n```python\nb = a.next; a.next = new; new.prev = a; new.next = b; b.prev = new\n```',
      },
      {
        front: 'Find the head-deletion bug when modifying `head` directly:\n\n```python\ndef delete_head(head, target):\n    if head and head.val == target:\n        head = head.next  # caller still holds old head!\n```',
        back: 'Bug: Rebinding local parameter `head` does not update the caller’s reference.\n\nAlways `return dummy.next` as the new head.',
      },
      {
        front: 'Find the cycle removal edge-case failure:\n\n```python\n# Cycle points directly back to head (1 -> 2 -> 3 -> 1):\nslow = head\nwhile slow.next is not fast.next: slow, fast = slow.next, fast.next\n```',
        back: 'Bug: When meeting point IS `head`, `slow` and `fast` start equal so advancing together misses `head`!\n\nHandle `if slow is fast: while fast.next is not slow: fast = fast.next` separately.',
      },
      {
        front: 'Find the bug in Merge Two Lists that skips leftover nodes:\n\n```python\nwhile l1 and l2: ...\nreturn dummy.next  # Forgot tail.next = l1 or l2!\n```',
        back: 'Bug: Drops all remaining nodes of the longer sorted list!\n\nFix:\n```python\ntail.next = l1 or l2\nreturn dummy.next\n```',
      },
      {
        front: 'Find the `RecursionError` cause on large linked lists:\n\n```python\ndef length(head):  # 50,000 nodes\n    return 0 if not head else 1 + length(head.next)\n```',
        back: 'Error: `RecursionError: maximum recursion depth exceeded` past ~1,000 frames.\n\nWalk iteratively with `while curr:` (`O(1)` space).',
      },
    ],
    quizQuestions: [
      {
        prompt: 'After iterative `reverse_list(head)` terminates, which variable holds the new head of the reversed list?',
        codeSnippet: 'while curr:\n    nxt = curr.next; curr.next = prev; prev = curr; curr = nxt\nreturn ???',
        options: ['curr', 'nxt', 'head', 'prev', 'None'],
        correctIndex: 3,
        explanation: 'Loop exits once `curr` becomes `None`; `prev` points to the original tail (now the reversed head).',
      },
      {
        prompt: 'What is the auxiliary space complexity of Floyd’s cycle detection AND two-pointer list intersection?',
        codeSnippet: 'while p is not q: p = p.next if p else headB ...',
        options: ['O(n)', 'O(log n)', 'O(n + m)', 'O(1)', 'O(n²)'],
        correctIndex: 3,
        explanation: 'Both techniques track strictly constant pointer references without hash sets.',
      },
      {
        prompt: 'In `middle_node([1, 2, 3, 4])` using `slow = fast = head; while fast and fast.next:`, which value does `slow` return?',
        codeSnippet: 'slow = slow.next; fast = fast.next.next',
        options: ['1', '2 (first middle)', '3 (second middle)', '4', 'None'],
        correctIndex: 2,
        explanation: 'Step 1: slow=2, fast=3; Step 2: slow=3, fast=None -> stops at second middle `3`.',
      },
      {
        prompt: 'What advantage does a Doubly Linked List hold over a Singly Linked List in an LRU Cache?',
        codeSnippet: '# Evict node stored directly in hash map cache[key]',
        options: [
          'Enables O(1) random index lookup `dll[k]`',
          'Uses less memory per node than Singly Linked Lists',
          'Supports O(1) unlinking given ONLY a reference to the node (without scanning from head)',
          'Prevents cycles automatically',
          'Keeps nodes automatically sorted by key',
        ],
        correctIndex: 2,
        explanation: 'Knowing `node.prev` and `node.next` lets LRU Cache unlink and move nodes to front in O(1).',
      },
      {
        prompt: 'What happens to `[1, 2, 3, 4, 5]` under `reverse_k_group(head, k=3)`?',
        codeSnippet: '# Standard k-group reversal rule',
        options: [
          '[3, 2, 1, 5, 4]',
          '[3, 2, 1, 4, 5]',
          '[5, 4, 3, 2, 1]',
          '[1, 2, 3, 4, 5]',
          'Raises IndexError',
        ],
        correctIndex: 1,
        explanation: 'The complete 3-node group `[1,2,3]` reverses to `[3,2,1]`; trailing `< k` nodes `[4,5]` stay in original order.',
      },
    ],
  },

  // ==================== MODULE 10 ====================
  {
    title: 'Stacks, Monotonic Stacks, Queues, Deques, Heaps & Sliding Window Max',
    subject: '10. Stack and Queue',
    curriculumTopic: 'Monotonic Stack',
    rawContent:
      'Stack & Queue cover LIFO stack operations (`push`/`pop`/`peek`), array and linked implementations, Balanced Parentheses, Next Greater & Previous Smaller Element, Monotonic Stack, O(1) Min Stack, Largest Rectangle in Histogram, FIFO Queues via deque, Circular Queue ring buffer, Deque, Priority Queue (`heapq`), Queue using Stacks, Stack using Queues, and O(n) Sliding Window Maximum.',
    summary: `Stacks enforce Last-In First-Out (LIFO) ordering where nested scopes unwind cleanly in O(1) per operation (Balanced Parentheses, expression parsing, DFS), while Queues enforce First-In First-Out (FIFO) level progression (BFS, task buffers, rate limiters). Using \`collections.deque\` gives true O(1) pushes and pops at both ends—never use slow O(n) \`list.pop(0)\`.

Monotonic Stacks solve nearest-boundary queries in strictly O(n) amortized time because each index enters and leaves the stack at most once: decreasing stacks resolve Next Greater Element / Daily Temperatures, while increasing stacks locate Previous Smaller boundaries for Largest Rectangle in Histogram.

Dual-structure and bounded-window adaptations complete the toolkit: Min Stack caches prefix minimums per frame (\`<=\` handles duplicate minimums); two-stack Queues achieve O(1) amortized transfers by pouring only when \`out\` empties; Circular Queues wrap \`(head + size) % cap\`; and Monotonic Deques solve Sliding Window Maximum in O(n).`,
    codeExample: `# Monotonic Stack (Histogram) & Monotonic Deque (Sliding Window Max)
from collections import deque

def largest_rectangle(heights: list[int]) -> int:
    st, best = [], 0
    for i, h in enumerate(heights + [0]):
        while st and heights[st[-1]] >= h:
            height = heights[st.pop()]
            left = st[-1] if st else -1
            best = max(best, height * (i - left - 1))
        st.append(i)
    return best

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq, res = deque(), []
    for i, x in enumerate(nums):
        while dq and dq[0] <= i - k: dq.popleft()
        while dq and nums[dq[-1]] <= x: dq.pop()
        dq.append(i)
        if i >= k - 1: res.append(nums[dq[0]])
    return res

print("Histogram:", largest_rectangle([2, 1, 5, 6, 2, 3]))
print("WindowMax:", max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3))`,
    keyConcepts: [
      {
        term: 'Monotonic Stack Amortization',
        definition: 'Even with a `while` loop popping smaller/larger indices, each index is pushed once and popped at most once -> O(n) total time.',
        example: 'Sentinel `0` appended to `heights` flushes all lingering histogram bars cleanly.',
        codeSnippet: 'for i, h in enumerate(heights + [0]): ...',
      },
      {
        term: 'Monotonic Deque (`Sliding Window Max`)',
        definition: 'Store indices in decreasing-value order; evict stale `dq[0] <= i - k` from the front and dominated `<= x` from the back.',
        example: '`nums[dq[0]]` is always the current window max once `i >= k - 1`.',
        codeSnippet: 'while dq and dq[0] <= i - k: dq.popleft()',
      },
      {
        term: 'Min Stack Duplicate Minimum Guard',
        definition: 'In two-stack MinStack, push duplicates (`<= mn[-1]`) or store `(val, cur_min)` tuples so popping one min copy preserves the next.',
        example: 'Push `2`, push `2`, pop -> `getMin()` remains `2`.',
        codeSnippet: 'if not self.mn or v <= self.mn[-1]: self.mn.append(v)',
      },
    ],
    takeaways: [
      'Use `collections.deque.popleft()` instead of `list.pop(0)` to avoid `O(n²)` queue degradation.',
      'In Queue using Stacks, pour `in_stack` -> `out_stack` ONLY when `out_stack` is empty.',
      'Store indices (not raw values) inside monotonic stacks/deques to track widths and expirations.',
    ],
    workedExamples: [
      {
        title: 'Balanced Brackets & Next Greater Element',
        code: `def is_valid(s):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    st = []\n    for ch in s:\n        if ch in pairs:\n            if not st or st.pop() != pairs[ch]: return False\n        else: st.append(ch)\n    return not st\nprint(is_valid("({[]})"), is_valid("([)]"))`,
        output: `True False`,
        explanation: 'Unclosed brackets remaining at loop end fail via `return not st`.',
      },
      {
        title: 'Amortized O(1) Queue Using Two Stacks',
        code: `class MyQueue:\n    def __init__(self): self.i, self.o = [], []\n    def push(self, x): self.i.append(x)\n    def pop(self):\n        if not self.o:\n            while self.i: self.o.append(self.i.pop())\n        return self.o.pop()\nq = MyQueue(); q.push(1); q.push(2)\nprint(q.pop(), q.pop())`,
        output: `1 2`,
        explanation: 'Pouring only when `self.o` empties maintains FIFO ordering in amortized O(1).',
      },
      {
        title: 'Ring-Buffer Circular Queue',
        code: `class CircularQueue:\n    def __init__(self, k): self.a, self.h, self.sz, self.k = [0]*k, 0, 0, k\n    def enQueue(self, v):\n        if self.sz == self.k: return False\n        self.a[(self.h + self.sz) % self.k] = v; self.sz += 1; return True\n    def deQueue(self):\n        if not self.sz: return False\n        self.h = (self.h + 1) % self.k; self.sz -= 1; return True\ncq = CircularQueue(2)\nprint(cq.enQueue(10), cq.enQueue(20), cq.enQueue(30))`,
        output: `True True False`,
        explanation: 'Tracking explicit `sz` separates empty (`0`) from full (`k`) without wasting a slot.',
      },
    ],
    exampleQuestions: [
      {
        question: 'In `Queue using Stacks`, what breaks if you pour `in_stack` into `out_stack` while `out_stack` is non-empty?',
        code: '# out=[2], in=[3] -> pouring onto out produces [2, 3]',
        answer: 'New item `3` lands ON TOP of older item `2`, popping out of FIFO order.',
        explanation: 'Wait until `out` completely drains before transferring `in`.',
      },
      {
        question: 'Why does `MinStack` fail on duplicate minimums if you write `v < mn[-1]` instead of `<=`?',
        code: '# push(1), push(1), pop() -> getMin()',
        answer: 'Popping the first `1` pops the only `1` in `mn`, corrupting `getMin()`.',
        explanation: 'Track equal minimums too (`<=`) or keep `(val, min)` pairs.',
      },
      {
        question: 'Why do we store INDICES rather than raw values in `max_sliding_window`?',
        code: 'while dq and dq[0] <= i - k: dq.popleft()',
        answer: 'Only indices tell whether `dq[0]` has slid past `i - k` when duplicate numbers exist.',
        explanation: 'Index subtraction expires out-of-range maxima cleanly in O(1).',
      },
    ],
    flashcards: [
      {
        front: 'Find the bug in this `Valid Parentheses` function:\n\n```python\ndef is_valid(s):\n    st = []\n    for ch in s:\n        if ch in "([{": st.append(ch)\n        elif not st or pairs[ch] != st.pop(): return False\n    return True  # BUG!\n```',
        back: 'Bug: Returns `True` on unclosed openers like `"((("` because the stack wasn’t checked to be empty at the end!\n\nFix: `return not st`.',
      },
      {
        front: 'Find the RPN operand order bug:\n\n```python\n# Evaluating ["4", "2", "-"] -> expected 2:\na, b = st.pop(), st.pop()\nst.append(a - b)\n```',
        back: 'Bug: Stack pops top operand (`2`) first into `a` and left operand (`4`) into `b`, computing `2 - 4 = -2`!\n\nPop `b, a = st.pop(), st.pop()` and compute `a - b`.',
      },
      {
        front: 'Find the `MinStack` duplicate minimum bug:\n\n```python\nif not self.mn or x < self.mn[-1]:\n    self.mn.append(x)  # strict <!\n```',
        back: 'Bug: Pushing `0, 1, 0` and popping one `0` pops `mn[-1]`, leaving `getMin() == 1`!\n\nUse `x <= self.mn[-1]`.',
      },
      {
        front: 'Find the `Queue using Stacks` ordering bug:\n\n```python\ndef peek(self):\n    while self.in_st: self.out_st.append(self.in_st.pop())\n    return self.out_st[-1]\n```',
        back: 'Bug: Missing `if not self.out_st:` guard pours newer items from `in_st` directly on top of waiting older items in `out_st`!\n\nWrap the `while` loop in `if not self.out_st:`.',
      },
      {
        front: 'Find the Histogram width calculation bug when stack empties:\n\n```python\nh = heights[st.pop()]\nwidth = i - st[-1] - 1  # Crashes when st is empty!\n```',
        back: 'Error: `IndexError` when popping the shortest/first bar empties `st`!\n\nUse `left = st[-1] if st else -1; width = i - left - 1`.',
      },
      {
        front: 'Find the Histogram leftover-bars bug:\n\n```python\nfor i, h in enumerate(heights):  # no trailing 0 sentinel!\n    ...\nreturn best  # ignores increasing bars still on stack!\n```',
        back: 'Bug: Monotonically increasing suffixes like `[1, 2, 3]` stay unpopped on the stack and return `best = 0`!\n\nIterate `enumerate(heights + [0])`.',
      },
      {
        front: 'Find the performance bug in this BFS queue:\n\n```python\nq = [start]\nwhile q: u = q.pop(0)  # O(V) shift per pop!\n```',
        back: 'Complexity Bug: `list.pop(0)` shifts every item (`O(n)`), bloating BFS to `O(V²)`. Use `collections.deque.popleft()` (`O(1)`).',
      },
      {
        front: 'Find the `Sliding Window Max` premature output bug:\n\n```python\ndq.append(i)\nres.append(nums[dq[0]])  # Appends for i = 0 .. k-2 too!\n```',
        back: 'Bug: Emits partial windows before index `k - 1` closes the first full `k`-window.\n\nGuard with `if i >= k - 1: res.append(nums[dq[0]])`.',
      },
      {
        front: 'Find the `Stack using Queue` over-rotation bug:\n\n```python\nq.append(x)\nfor _ in range(len(q)): q.append(q.popleft())\n```',
        back: 'Bug: Rotating `len(q)` full turns puts the newest element `x` right back at the tail instead of the front!\n\nRotate `len(q) - 1` times.',
      },
      {
        front: 'Find the Circular Queue wrap-around IndexError:\n\n```python\nself.rear += 1\nself.arr[self.rear] = val  # never takes % capacity!\n```',
        back: 'Error: `IndexError` as soon as `rear` reaches `capacity`.\n\nWrap indices cleanly with `(self.head + self.size) % self.cap`.',
      },
    ],
    quizQuestions: [
      {
        prompt: 'What is the amortized time complexity of `Queue using Two Stacks` across `n` pushes and `n` pops?',
        codeSnippet: 'if not out: while inp: out.append(inp.pop())',
        options: ['O(n²)', 'O(n log n)', 'O(1) per operation (O(n) total)', 'O(log n)', 'O(k)'],
        correctIndex: 2,
        explanation: 'Every pushed element moves between stacks at most once, bounding average cost per operation at O(1).',
      },
      {
        prompt: 'Using Next Greater Element (`nums = [2, 1, 5, 3, 4]`), what is the resulting array?',
        codeSnippet: 'next_greater([2, 1, 5, 3, 4])',
        options: [
          '[5, 5, -1, 4, -1]',
          '[5, 5, -1, -1, -1]',
          '[1, 5, 3, 4, -1]',
          '[-1, 5, 4, 4, -1]',
          '[5, 2, -1, 4, -1]',
        ],
        correctIndex: 0,
        explanation: 'For `2` -> `5`, `1` -> `5`, `5` -> `-1`, `3` -> `4`, `4` -> `-1`.',
      },
      {
        prompt: 'What invariant must the deque maintain inside `Sliding Window Maximum`?',
        codeSnippet: 'while dq and nums[dq[-1]] <= x: dq.pop()',
        options: [
          'Indices sorted ascending AND values monotonically decreasing',
          'Indices sorted descending AND values monotonically increasing',
          'Only even indices stored',
          'Heap property with parent <= children',
          'Exact sorted permutation of the whole array',
        ],
        correctIndex: 0,
        explanation: 'Oldest valid max index stays at front (`dq[0]`), with smaller trailing dominated items evicted.',
      },
      {
        prompt: 'Which stack condition computes `Largest Rectangle in Histogram` widths in one pass?',
        codeSnippet: '# When bar i is shorter than top of stack',
        options: [
          'A monotonically decreasing stack sorted largest-to-smallest',
          'A monotonically increasing stack of bar indices with trailing `0` sentinel',
          'A sorted array of bar heights',
          'Two stacks alternating odd/even indices',
          'Circular queue of capacity k',
        ],
        correctIndex: 1,
        explanation: 'Whenever a shorter bar arrives, it closes the right span of taller bars waiting on the increasing stack.',
      },
      {
        prompt: 'Why is `collections.deque` strongly preferred over `queue.Queue` in single-threaded DSA problems?',
        codeSnippet: 'from collections import deque',
        options: [
          '`deque` supports O(1) ends without thread-locking overhead',
          '`queue.Queue` does not support integers',
          '`deque` sorts items automatically on append',
          '`queue.Queue` raises OverflowError after 10 items',
          '`deque` takes O(log n) random indexing',
        ],
        correctIndex: 0,
        explanation: '`queue.Queue` acquires Python mutex locks on every operation, which slows single-threaded BFS.',
      },
    ],
  },
];
