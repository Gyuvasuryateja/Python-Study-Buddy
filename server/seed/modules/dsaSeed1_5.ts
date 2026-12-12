import type { ModuleSeedSpec } from './dsaSeedTypes.ts';

export const DSA_SEED_MODULES_1_5: ModuleSeedSpec[] = [
  // ==================== MODULE 1 ====================
  {
    title: 'Python Prerequisites, Collections, Recursion & Number Practice',
    subject: '1. Programming Fundamentals',
    curriculumTopic: 'Recursion basics',
    rawContent:
      'Programming fundamentals for DSA cover variables and data types, input()/print() I/O, operators, conditional statements, for/while and nested loops, functions, built-in collections (lists, strings, tuples, sets, dictionaries), recursion basics, and classic math practice programs (number patterns, primes, palindrome, Armstrong number, Fibonacci series, factorial).',
    summary: `Strong Data Structures and Algorithms problem-solving in Python starts with fluid mastery of variables, dynamic object references, input/output parsing, operators, conditional branching, and deterministic loop structures (for, while, nested loops). Understanding integer division (//), modulo (%), and loop exit control keeps index math clean and off-by-one free.

Equally critical are Python's core data primitives: mutable ordered lists, immutable strings and tuples, O(1)-lookup sets for uniqueness tests, and dictionaries for instant frequency counting and memo caches. Knowing when mutability enables in-place swaps versus when hashability restricts keys to ints, strings, or tuples prevents subtle runtime crashes.

Finally, recursive functions and foundational number-theory drills—number patterns, prime checking in O(sqrt(n)), palindrome verification, Armstrong numbers, iterative Fibonacci, and factorials—build the mental discipline of tracing base conditions, loop invariants, and execution bounds before advancing into Big-O complexity analysis.`,
    codeExample: `# Core Python DSA Toolkit: Primes, Palindrome, Armstrong, Fibonacci & Factorial
def is_prime(n: int) -> bool:
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True

def is_armstrong(n: int) -> bool:
    digits = [int(ch) for ch in str(n)]
    power = len(digits)
    return sum(d ** power for d in digits) == n

def fib_series(k: int) -> list[int]:
    a, b, out = 0, 1, []
    for _ in range(k):
        out.append(a)
        a, b = b, a + b
    return out

print("Primes:", [x for x in range(1, 20) if is_prime(x)])
print("153 Armstrong:", is_armstrong(153))
print("Fib(7):", fib_series(7))`,
    keyConcepts: [
      {
        term: 'O(sqrt(n)) Primality & Divisors',
        definition: 'Factors pair above and below sqrt(n), so scanning divisors up to int(n ** 0.5) proves primality cleanly.',
        example: 'Checking divisors 2..9 suffices to test if 97 is prime.',
        codeSnippet: 'all(n % d != 0 for d in range(2, int(n ** 0.5) + 1))',
      },
      {
        term: 'Sets & Dicts in Fundamentals',
        definition: 'Sets provide O(1) duplicate filtering and membership checks; dicts map keys to frequencies or indices in O(1).',
        example: 'Count distinct words or track seen elements in linear passes.',
        codeSnippet: 'counts = {}; counts[x] = counts.get(x, 0) + 1',
      },
      {
        term: 'Recursion Base & Shrink Step',
        definition: 'Every recursive function must have a reachable base case and strictly smaller subproblem arguments.',
        example: 'Factorial stops at n <= 1 and recurses on n - 1.',
        codeSnippet: 'def fact(n): return 1 if n <= 1 else n * fact(n - 1)',
      },
    ],
    takeaways: [
      'Always use `int(input())` or `map(int, input().split())` since `input()` returns raw `str`.',
      'Guard negative/edge values in `while` and recursive base conditions (`n <= 1` rather than only `n == 1`).',
      'Prefer `collections.Counter` or `dict` over repeatedly calling `list.count(x)` inside a loop.',
    ],
    workedExamples: [
      {
        title: 'Right-Triangle Number Pattern with Nested Loops',
        code: `n = 4\nfor r in range(1, n + 1):\n    print(" ".join(str(c) for c in range(1, r + 1)))`,
        output: `1\n1 2\n1 2 3\n1 2 3 4`,
        explanation: 'Outer loop fixes row `r`; inner comprehension prints `1..r` cleanly.',
      },
      {
        title: 'Integer Palindrome Check Without Converting to String',
        code: `def is_int_palindrome(n: int) -> bool:\n    if n < 0: return False\n    orig, rev = n, 0\n    while n:\n        rev = rev * 10 + (n % 10)\n        n //= 10\n    return orig == rev\n\nprint(is_int_palindrome(12321), is_int_palindrome(120))`,
        output: `True False`,
        explanation: 'Using `% 10` and `// 10` builds `rev` in O(digits) time and O(1) space.',
      },
      {
        title: 'Dictionary Frequency + Tuple/Set Uniqueness',
        code: `nums = [4, 2, 4, 3, 2, 1]\nseen = set(nums)\nfreq = {}\nfor x in nums: freq[x] = freq.get(x, 0) + 1\nprint("unique:", sorted(seen), "freq[4]:", freq[4])`,
        output: `unique: [1, 2, 3, 4] freq[4]: 2`,
        explanation: 'Converting to a `set` deduplicates while `dict.get` safely tallies counts.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does `sum([1, 2])` break if you previously assigned `sum = 10`?',
        code: `sum = 10\ntotal = sum([1, 2])`,
        answer: 'Raises TypeError: \'int\' object is not callable',
        explanation: 'Shadowing a built-in identifier overwrites the global function name in your local scope.',
      },
      {
        question: 'What does `5 / 2` vs `5 // 2` vs `-5 // 2` evaluate to in Python?',
        code: `print(5 / 2, 5 // 2, -5 // 2)`,
        answer: '2.5, 2, -3',
        explanation: 'Python `//` performs floor division toward negative infinity, rounding `-2.5` down to `-3`.',
      },
      {
        question: 'Why check divisors only up to `int(n ** 0.5) + 1` in prime checking?',
        code: `for d in range(2, int(n ** 0.5) + 1): ...`,
        answer: 'Any composite `n = a * b` must have at least one factor `<= sqrt(n)`.',
        explanation: 'Stops checking redundant complementary factors above `sqrt(n)` in `O(sqrt(n))` time.',
      },
    ],
    flashcards: [
      {
        front: 'Find the error in this `input()` number addition code:\n\n```python\na = input()\nb = input()\nprint(a + b)  # input: "3" and "4" -> prints "34"\n```',
        back: 'Error: String concatenation instead of integer addition because `input()` always returns `str`.\n\nFix by parsing integers:\n```python\na, b = int(input()), int(input())\nprint(a + b)  # 7\n```',
      },
      {
        front: 'Find the error in this factorial recursion code:\n\n```python\ndef fact(n):\n    return n * fact(n - 1)\nprint(fact(5))\n```',
        back: 'Error: `RecursionError`—missing base condition to terminate recursion.\n\nFix:\n```python\ndef fact(n):\n    return 1 if n <= 1 else n * fact(n - 1)\n```',
      },
      {
        front: 'Find the error in this prime-checking function:\n\n```python\ndef is_prime(n):\n    for d in range(2, n):\n        if n % d == 0:\n            return False\n    return True\nprint(is_prime(1))\n```',
        back: 'Bug: `is_prime(1)` returns `True` (`1` is NOT prime!), and scanning to `n` takes `O(n)` instead of `O(sqrt(n))`.\n\nFix:\n```python\ndef is_prime(n):\n    if n < 2: return False\n    return all(n % d != 0 for d in range(2, int(n**0.5) + 1))\n```',
      },
      {
        front: 'Find the error in this set initialization code:\n\n```python\ns = {}\ns.add(10)\n```',
        back: 'Error: `AttributeError: \'dict\' object has no attribute \'add\'`—`{}` creates an empty `dict`, not a `set`!\n\nFix:\n```python\ns = set()\ns.add(10)\n```',
      },
      {
        front: 'Find the error in this tuple update code:\n\n```python\npair = (1, 2)\npair[0] = 9\n```',
        back: 'Error: `TypeError: \'tuple\' object does not support item assignment` because tuples are immutable.\n\nFix with a list or build a new tuple:\n```python\npair = (9, pair[1])\n```',
      },
      {
        front: 'Find the error in this list-as-dict-key code:\n\n```python\nmemo = {[0, 1]: 10}\n```',
        back: 'Error: `TypeError: unhashable type: \'list\'`—mutable objects cannot be dictionary keys or set elements.\n\nFix with an immutable tuple key:\n```python\nmemo = {(0, 1): 10}\n```',
      },
      {
        front: 'Find the error in this dictionary counter code:\n\n```python\nfreq = {}\nfor ch in "dsa":\n    freq[ch] += 1\n```',
        back: 'Error: `KeyError` on the first unseen character because `freq[ch]` does not exist yet.\n\nFix with `.get()` or `Counter`:\n```python\nfreq[ch] = freq.get(ch, 0) + 1\n```',
      },
      {
        front: 'Find the error in this `while` loop `continue` snippet:\n\n```python\ni = 0\nwhile i < 5:\n    if i == 2:\n        continue\n    print(i)\n    i += 1\n```',
        back: 'Error: Infinite loop! When `i == 2`, `continue` jumps past `i += 1`, keeping `i == 2` forever.\n\nFix by incrementing before `continue`:\n```python\nfor i in range(5):\n    if i != 2: print(i)\n```',
      },
      {
        front: 'Find the error in this conditional comparison:\n\n```python\nch = "b"\nif ch == "a" or "e":\n    print("vowel")\n```',
        back: 'Bug: Always prints `"vowel"` because non-empty `"e"` is truthy in `(ch == "a") or ("e")`.\n\nFix using membership `in`:\n```python\nif ch in ("a", "e"):\n    print("vowel")\n```',
      },
      {
        front: 'Find the error in this Armstrong number loop:\n\n```python\nn, total = 153, 0\nwhile n > 0:\n    d = n % 10\n    total += d ** 3\n    n //= 10\nprint(total == n)\n```',
        back: 'Bug: Loop mutated `n` down to `0`, so `total == n` compares `153 == 0` (`False`)!\n\nFix by saving `orig = n` first:\n```python\norig = n\n# ... loop ...\nprint(total == orig)\n```',
      },
    ],
    quizQuestions: [
      {
        prompt: 'What does `is_armstrong(153)` evaluate to and why?',
        codeSnippet: 'sum(int(d) ** 3 for d in "153") == 153',
        options: [
          'True because 1³ + 5³ + 3³ = 1 + 125 + 27 = 153',
          'False because 1 + 5 + 3 = 9',
          'True because 153 is divisible by 3',
          'False because 153 is an even palindrome',
          'Raises TypeError mixing str and int',
        ],
        correctIndex: 0,
        explanation: 'An Armstrong number equals the sum of its digits each raised to the power of digit count: 1 + 125 + 27 = 153.',
      },
      {
        prompt: 'Why does `-7 // 2` return `-4` instead of `-3` in Python?',
        codeSnippet: 'print(-7 // 2)',
        options: [
          'Because `//` floors toward negative infinity (`floor(-3.5) == -4`)',
          'Because Python always rounds away from zero',
          'Because modulo overrides division sign',
          'Because `//` only operates on positive ints',
          'SyntaxError on negative floor division',
        ],
        correctIndex: 0,
        explanation: 'Python integer floor division rounds downward toward negative infinity, unlike C/Java truncation toward zero.',
      },
      {
        prompt: 'What is printed by this dictionary mutability test?',
        codeSnippet: 'd = {"x": [1]}\nx_ref = d["x"]\nx_ref.append(2)\nprint(d["x"])',
        options: ['[1]', '[1, 2]', '[2]', 'KeyError', 'TypeError'],
        correctIndex: 1,
        explanation: '`x_ref` aliases the same mutable list stored inside `d["x"]`, so appending modifies the dictionary entry too.',
      },
      {
        prompt: 'Which loop checks primality of `n >= 2` in `O(sqrt(n))` time without missing edge cases?',
        codeSnippet: '# Check if integer n is prime',
        options: [
          'range(2, n)',
          'range(1, n // 2)',
          'range(2, int(n ** 0.5) + 1)',
          'range(0, n, 2)',
          'range(2, int(n ** 0.5))',
        ],
        correctIndex: 2,
        explanation: 'Stopping at `int(n ** 0.5) + 1` includes `sqrt(n)` (critical for perfect squares like 49 or 25!).',
      },
      {
        prompt: 'What does `fib_iter(5)` return when Fibonacci starts `F(0)=0, F(1)=1`?',
        codeSnippet: 'a, b = 0, 1\nfor _ in range(5):\n    a, b = b, a + b\nprint(a)',
        options: ['3', '5', '8', '2', '13'],
        correctIndex: 1,
        explanation: 'After 5 tuple steps `(0,1)->(1,1)->(1,2)->(2,3)->(3,5)->(5,8)`, `a` holds `5`.',
      },
    ],
  },

  // ==================== MODULE 2 ====================
  {
    title: 'Asymptotic Bounds, Loop & Recursion Cost & Big-O Reference',
    subject: '2. Time and Space Complexity',
    curriculumTopic: 'Big O notation',
    rawContent:
      'Time and space complexity measure algorithmic growth as input size n scales: best/average/worst cases, Big O (upper bound), Big Omega (lower bound), Big Theta (tight bound), single/nested/halving loop analysis, recursion recurrence trees, and common complexity classes from O(1) through O(n!).',
    summary: `Asymptotic analysis decouples algorithm efficiency from CPU clock speed, compiler flags, or OS background noise by measuring how step count and extra memory scale relative to input size n. Every algorithm must be judged by both time complexity and auxiliary space complexity (extra heap + recursion stack memory allocated beyond inputs).

Formal bounds separate Big O (O, upper bound / worst-case ceiling), Big Omega (Ω, lower bound / best-case floor), and Big Theta (Θ, tight two-sided bound when best and worst rates match). Mastering loop-cost rules immediately converts code shapes into math: independent consecutive loops add, nested loops multiply, multiplicative \`i *= 2\` steps log₂(n) times, and triangle loops \`sum(i)\` still stay O(n²).

Recursion cost decomposes into a tree: total time equals the sum of work across all tree nodes (e.g., O(n log n) for Merge Sort's log n balanced levels with n merge work per level), while auxiliary stack space equals max active tree height—not total node count.`,
    codeExample: `# Contrasting Complexity Classes Visually on n = 1024
def constant_o1(arr):
    return arr[0] if arr else None           # O(1)

def log_on(n):
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps                               # O(log n) -> 10 steps for 1024

def linear_on(arr):
    return sum(arr)                            # O(n) -> 1024 steps

def triangle_n2(n):
    ops = 0
    for i in range(n):
        for j in range(i, n):
            ops += 1
    return ops                                 # n*(n+1)//2 = O(n^2)

print("O(log 1024):", log_on(1024), "O(n^2) for 10:", triangle_n2(10))`,
    keyConcepts: [
      {
        term: 'Big O vs Big Omega vs Big Theta',
        definition: 'O(f(n)) caps worst growth from above, Ω(f(n)) bounds best growth from below, and Θ(f(n)) pins tight growth when both match.',
        example: 'Insertion Sort is Ω(n) best case (sorted), O(n²) worst case (reversed); Merge Sort is Θ(n log n) always.',
        codeSnippet: '# Sorted -> Insertion Sort finishes in n-1 comparisons (Omega(n))',
      },
      {
        term: 'Halving Loops (`O(log n)`)',
        definition: 'Loops multiplying or dividing the variable by constant k (`n //= 2`, `i *= 2`) execute O(log n) times.',
        example: 'Binary search halves remaining indices every iteration.',
        codeSnippet: 'while hi >= lo: mid = (lo + hi) // 2',
      },
      {
        term: 'Recursion Space = Tree Height',
        definition: 'DFS/recursion unwinds branches sequentially, so stack memory scales with tree height O(h) rather than total node calls.',
        example: 'Naive Fibonacci calls O(2ⁿ) nodes yet uses only O(n) call-stack depth.',
        codeSnippet: '# Balanced tree height log2(n) -> O(log n) stack frames',
      },
    ],
    takeaways: [
      'Drop constant coefficients (`3n -> O(n)`) and lower-order terms (`n² + 100n -> O(n²)`).',
      'Watch hidden `O(n)` Python traps inside loops: `x in my_list`, `my_list.pop(0)`, and `"s += ch"` in loops.',
      'Auxiliary space includes call stack frames and allocated copies, excluding read-only input.',
    ],
    workedExamples: [
      {
        title: 'Recognizing `O(n)` vs `O(n²)` String Building Inside a Loop',
        code: `# O(n) idiomatic join vs naive quadratic += in non-C-optimized paths\nparts = [str(i) for i in range(5)]\ns = ",".join(parts)\nprint(s)`,
        output: `0,1,2,3,4`,
        explanation: 'Strings are immutable; collecting chunks and joining once guarantees `O(n)` time and space.',
      },
      {
        title: 'Nested Harmonic Loop Complexity: `O(n log n)` (NOT `O(n²)`!)',
        code: `n, ops = 16, 0\nfor step in range(1, n + 1):\n    for j in range(step, n + 1, step):\n        ops += 1\nprint("Sieve/Harmonic ops:", ops)`,
        output: `Sieve/Harmonic ops: 50`,
        explanation: 'Sum of `n/1 + n/2 + ... + n/n = n * H_n = O(n log n)`, classic harmonic series bound.',
      },
      {
        title: 'Recursion Cost with Shared Halving (`O(n log n)`)',
        code: `def count_mergesort_work(n):\n    if n <= 1: return 0\n    return n + count_mergesort_work(n // 2) + count_mergesort_work(n - n // 2)\n\nprint("Total work ops for n=16:", count_mergesort_work(16))`,
        output: `Total work ops for n=16: 64`,
        explanation: 'Wait: `16 * log2(16) = 64`—every depth level sums cleanly to `n` across `log2(n)` levels.',
      },
    ],
    exampleQuestions: [
      {
        question: 'What is the time complexity of `for i in range(n): if target in my_list: ...` where `len(my_list) == n`?',
        code: 'for i in range(n):\n    if i in my_list: count += 1',
        answer: 'O(n²)',
        explanation: '`in` on a Python `list` performs an O(n) linear scan inside an O(n) loop -> O(n²). Use a `set` for O(n)!',
      },
      {
        question: 'Order complexity classes fastest to slowest: O(n log n), O(n²), O(1), O(2ⁿ), O(log n), O(n), O(n!).',
        code: '# Rank asymptotic growth as n -> infinity',
        answer: 'O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ) < O(n!)',
        explanation: 'Constant < Logarithmic < Linear < Linearithmic < Quadratic < Exponential < Factorial.',
      },
      {
        question: 'If an algorithm allocates a fresh array of length `n` only once at the start and runs in `O(n log n)` time, what are time and space complexity?',
        code: 'buf = [0] * len(nums)',
        answer: 'Time O(n log n), Auxiliary Space O(n)',
        explanation: 'Space counts peak simultaneous memory allocated (`O(n)`), independent of how many passes read it.',
      },
    ],
    flashcards: [
      {
        front: 'Find the performance bug in this O(n)-intended Python loop:\n\n```python\ndef has_overlap(a: list[int], b: list[int]) -> bool:\n    return any(x in b for x in a)  # n = 100_000 each\n```',
        back: 'Complexity Bug: `x in b` on a `list` takes `O(n)` per check, making the loop `O(n²)` (~10¹⁰ ops).\n\nConvert `b` to a `set` for `O(n)` total time:\n```python\nb_set = set(b)\nreturn any(x in b_set for x in a)\n```',
      },
      {
        front: 'Find the complexity trap in this Queue pop loop:\n\n```python\nq = list(range(100_000))\nwhile q:\n    val = q.pop(0)\n```',
        back: 'Complexity Bug: `list.pop(0)` shifts every remaining element left (`O(n)` per pop -> `O(n²)` total).\n\nUse `collections.deque.popleft()` for strict `O(1)` per pop (`O(n)` total):\n```python\nfrom collections import deque\nq = deque(range(100_000))\nwhile q: val = q.popleft()\n```',
      },
      {
        front: 'Find the hidden complexity error in this recursive function:\n\n```python\ndef rec_sum(arr):\n    if not arr: return 0\n    return arr[0] + rec_sum(arr[1:])\n```',
        back: 'Complexity Bug: Slicing `arr[1:]` allocates and copies a fresh slice on every frame -> `O(n²)` time AND `O(n²)` memory!\n\nPass index `i` instead (`O(n)` time/space):\n```python\ndef rec_sum(arr, i=0):\n    return 0 if i == len(arr) else arr[i] + rec_sum(arr, i + 1)\n```',
      },
      {
        front: 'Identify the complexity flaw in this unmemoized recursion:\n\n```python\ndef fib(n):\n    return n if n <= 1 else fib(n - 1) + fib(n - 2)\nprint(fib(50))\n```',
        back: 'Complexity Error: Exponential `O(2ⁿ)` calls (~10¹⁵ steps for `n=50`) freezes execution.\n\nUse iteration or `@cache` for `O(n)` time:\n```python\na, b = 0, 1\nfor _ in range(n): a, b = b, a + b\n```',
      },
      {
        front: 'Find the misidentified loop complexity in this comment:\n\n```python\ni = 1\nwhile i < n:\n    print(i)\n    i *= 2  # Developer wrote: O(n)\n```',
        back: 'Analysis Error: Doubling `i *= 2` takes strictly `log2(n)` steps -> **`O(log n)`**, NOT `O(n)`!',
      },
      {
        front: 'Find the analysis mistake in this double loop comment:\n\n```python\nfor i in range(n):\n    for j in range(i):  # Developer claimed O(n) since inner stops early\n        ops += 1\n```',
        back: 'Analysis Error: Triangle sum `0 + 1 + 2 + ... + (n - 1) = n(n - 1)/2` is still **`O(n²)`** quadratic, NOT `O(n)`!',
      },
      {
        front: 'Find the subtle time complexity mistake in two sequential loops:\n\n```python\nfor x in a: pass       # len(a) = N\nfor y in b: pass       # len(b) = M\n# Claimed: O(N * M)\n```',
        back: 'Analysis Error: Separate sequential loops ADD (`O(N + M)`), whereas ONLY nested loops MULTIPLY (`O(N * M)`).',
      },
      {
        front: 'Find the error in calling this inner helper inside `O(log n)` loop:\n\n```python\nfor power_step in log_steps:   # O(log n) iterations\n    arr.sort()                 # O(n log n) inside!\n# Claimed: O(log n) total\n```',
        back: 'Complexity Error: Running an `O(n log n)` sort inside an `O(log n)` loop multiplies to `O(n log² n)`, NOT `O(log n)`.',
      },
      {
        front: 'Find the misconception about auxiliary space in recursive binary tree traversal:\n\n```python\ndef preorder(root):\n    if not root: return\n    visit(root); preorder(root.left); preorder(root.right)\n# Claimed space: O(n) even on a perfectly balanced tree of 1,000,000 nodes\n```',
        back: 'Correction: Recursive stack depth is bounded by tree height `O(h)`, which is **`O(log n)`** (~20 frames) on balanced trees and `O(n)` ONLY on skewed chains.',
      },
      {
        front: 'Find the runtime bug when calling `min` inside an `O(n)` loop:\n\n```python\nres = []\nfor i in range(len(nums)):\n    res.append(min(nums[:i+1]))\n```',
        back: 'Complexity Bug: Both slicing `nums[:i+1]` and calling `min()` cost `O(i)`, making the whole pass `O(n²)`.\n\nTrack a running scalar minimum in `O(n)`:\n```python\ncur = float("inf")\nfor x in nums: cur = min(cur, x); res.append(cur)\n```',
      },
    ],
    quizQuestions: [
      {
        prompt: 'What is the time complexity of `i = n; while i > 0: i //= 3`?',
        codeSnippet: 'i = n\nwhile i > 0:\n    i //= 3',
        options: ['O(1)', 'O(log₃ n) = O(log n)', 'O(sqrt(n))', 'O(n)', 'O(n log n)'],
        correctIndex: 1,
        explanation: 'Dividing by a constant factor > 1 each step runs in logarithmic time O(log n) regardless of base.',
      },
      {
        prompt: 'Which asymptotic notation defines a strict UPPER bound on runtime?',
        codeSnippet: '# Growth f(n) <= c * g(n) for n >= n0',
        options: ['Big Omega Ω(g(n))', 'Big Theta Θ(g(n))', 'Big O O(g(n))', 'Little Omega ω(g(n))', 'Amortized O(1) only'],
        correctIndex: 2,
        explanation: 'Big O bounds worst-case runtime from above; Ω bounds from below; Θ bounds tightly from both sides.',
      },
      {
        prompt: 'What are the time and auxiliary space complexities of iterating `for i in range(n): for j in range(1000): ops += 1`?',
        codeSnippet: 'for i in range(n):\n    for j in range(1000):\n        ops += 1',
        options: [
          'Time O(n²), Space O(1)',
          'Time O(n), Space O(1)',
          'Time O(n log n), Space O(n)',
          'Time O(1), Space O(1)',
          'Time O(1000^n), Space O(1)',
        ],
        correctIndex: 1,
        explanation: 'Inner loop runs constant `1000` iterations independent of `n`, so `1000 * n` drops constant -> `O(n)` time, `O(1)` space.',
      },
      {
        prompt: 'For `n = 20`, which time complexity typically exceeds 1 billion operations first?',
        codeSnippet: '# Comparing O(n³), O(2ⁿ), O(n!)',
        options: ['O(1)', 'O(n log n)', 'O(n²)', 'O(n!)', 'O(log n)'],
        correctIndex: 3,
        explanation: 'At `n = 20`, `20! ≈ 2.4 × 10¹⁸` operations—vastly larger than `2²⁰ ≈ 10⁶` or `20² = 400`.',
      },
      {
        prompt: 'What is the time complexity of `for i in range(n): j = i; while j > 0: ...; # Wait: doubling j=1 while j<n vs i`? Let’s evaluate `for i in range(1, n+1): for j in range(i, n+1, i): pass`.',
        codeSnippet: 'for i in range(1, n + 1):\n    for j in range(i, n + 1, i):\n        ops += 1',
        options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log² n)', 'O(n * sqrt(n))'],
        correctIndex: 1,
        explanation: 'Inner loop executes `n / i` times; summing `n * (1 + 1/2 + ... + 1/n)` is the harmonic series `O(n log n)`.',
      },
    ],
  },

  // ==================== MODULE 3 ====================
  {
    title: 'Array Operations, Rotations, Kadane, Majority & Prefix Products',
    subject: '3. Arrays',
    curriculumTopic: "Kadane's Algorithm",
    rawContent:
      'Arrays & Python lists cover contiguous indexing/updating in O(1), linear insertion/deletion shifts, reversal & K-rotation in O(1) space, min/max/second largest, in-place duplicate removal & Move Zeroes, merging sorted arrays from the back, Kadane’s max subarray sum, Boyer-Moore Majority Element, XOR/Gauss Missing Number, Product of Array Except Self, and prefix-sum subarray problems.',
    summary: `Arrays store elements contiguously in memory so direct index reads and writes execute in strict O(1) time. In Python, lists act as dynamic arrays with amortized O(1) tail appends and O(n) interior insertions or deletions caused by shifting trailing elements.

Classic in-place array transformations minimize extra memory to O(1): the three-reverse trick rotates arrays left or right without copying, write-pointer compaction removes duplicates or pushes zeroes to the tail in a single forward scan, and reverse 3-pointer merging combines sorted arrays without overwriting unread elements.

High-frequency interview algorithms build directly atop these primitives: Kadane's Algorithm tracks current vs global maximum subarray sums in O(n), Boyer-Moore Voting identifies > n/2 majority elements in O(1) space, XOR/Gauss sums find missing numbers cleanly, and prefix-suffix passes compute Product of Array Except Self without division.`,
    codeExample: `# Kadane's Max Subarray, K-Rotate In-Place & Product Except Self
def max_subarray(nums: list[int]) -> int:
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best

def rotate_right(nums: list[int], k: int) -> None:
    if not nums: return
    k %= len(nums)
    def rev(l, r):
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1; r -= 1
    rev(0, len(nums) - 1); rev(0, k - 1); rev(k, len(nums) - 1)

def product_except_self(nums: list[int]) -> list[int]:
    n = len(nums)
    ans = [1] * n
    pref = 1
    for i in range(n): ans[i] = pref; pref *= nums[i]
    suff = 1
    for i in range(n - 1, -1, -1): ans[i] *= suff; suff *= nums[i]
    return ans

print("Kadane:", max_subarray([-2,1,-3,4,-1,2,1,-5,4]))
print("Product:", product_except_self([1, 2, 3, 4]))`,
    keyConcepts: [
      {
        term: 'Three-Reverse Rotation (`O(1)` Space)',
        definition: 'Reverse all elements, reverse `[0..k-1]`, then reverse `[k..n-1]` (after `k %= n`) to rotate right in-place.',
        example: 'Rotating `[1,2,3,4,5]` right by 2 -> `[5,4,3,2,1]` -> `[4,5,1,2,3]`.',
        codeSnippet: 'k %= len(nums); rev(0, n-1); rev(0, k-1); rev(k, n-1)',
      },
      {
        term: "Kadane's Max Subarray Sum",
        definition: 'At each element `x`, extend the running subarray (`cur + x`) or start fresh at `x` (`max(x, cur + x)`).',
        example: 'Works even when all array elements are negative if initialized to `nums[0]`.',
        codeSnippet: 'cur = max(x, cur + x); best = max(best, cur)',
      },
      {
        term: 'Product Except Self (No Division)',
        definition: 'Multiply prefix products left-to-right into `ans`, then multiply suffix products right-to-left in O(n) time.',
        example: 'Handles zeros safely where division would crash with ZeroDivisionError.',
        codeSnippet: 'ans[i] = prefix; prefix *= nums[i]',
      },
    ],
    takeaways: [
      'Initialize Kadane `cur = best = nums[0]` (NOT `0`) so all-negative inputs return the largest element.',
      'Normalize array rotation shifts with `k %= len(nums)` before slicing or reversing.',
      'Verify Boyer-Moore Majority candidate with a second pass unless a majority is guaranteed to exist.',
    ],
    workedExamples: [
      {
        title: 'Move Zeroes In-Place Preserving Relative Non-Zero Order',
        code: `nums = [0, 1, 0, 3, 12]\nw = 0\nfor r in range(len(nums)):\n    if nums[r] != 0:\n        nums[w], nums[r] = nums[r], nums[w]\n        w += 1\nprint(nums)`,
        output: `[1, 3, 12, 0, 0]`,
        explanation: 'Swapping non-zeros to write index `w` compacts values in a single O(n) pass with O(1) space.',
      },
      {
        title: 'Boyer-Moore Voting Algorithm for Majority Element (> n/2)',
        code: `def majority_element(nums):\n    cand = cnt = 0\n    for x in nums:\n        if cnt == 0: cand = x\n        cnt += 1 if x == cand else -1\n    return cand\nprint(majority_element([2, 2, 1, 1, 1, 2, 2]))`,
        output: `2`,
        explanation: 'Every minority element pairs off against one majority element, leaving the > n/2 owner standing.',
      },
      {
        title: 'Missing Number `[0..n]` Using XOR Cancellation',
        code: `def missing_number(nums):\n    ans = len(nums)\n    for i, x in enumerate(nums): ans ^= i ^ x\n    return ans\nprint(missing_number([9,6,4,2,3,5,7,0,1]))`,
        output: `8`,
        explanation: 'Identical values in `[0..n]` and `nums` cancel to `0`, leaving the missing integer without sum overflow.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does `product_except_self` avoid computing `total_prod // nums[i]`?',
        code: '# Suppose nums = [-1, 1, 0, -3, 3]',
        answer: 'Division fails on `0` elements (ZeroDivisionError), whereas prefix/suffix products work naturally with zeros.',
        explanation: 'Prefix/suffix multiplication handles zero, single-zero, and multi-zero inputs cleanly.',
      },
      {
        question: 'What happens in `max_subarray([-5, -2, -9])` if `best` was wrongly initialized to `0`?',
        code: 'cur = best = 0  # BUG on all-negative array!',
        answer: 'Returns `0` instead of `-2` (a non-empty subarray must include >= 1 element).',
        explanation: 'Initialize both `cur` and `best` to `nums[0]`.',
      },
      {
        question: 'How do you find Second Largest distinct element in one single O(n) scan?',
        code: 'first = second = float("-inf")',
        answer: 'On `x > first`: shift `second = first; first = x`; else on `first > x > second`: update `second = x`.',
        explanation: 'Guard `x < first` carefully so duplicates of the largest don’t overwrite `second`.',
      },
    ],
    flashcards: [
      {
        front: 'Find the bug in this Kadane Max Subarray code:\n\n```python\ndef max_subarray(nums):\n    cur = best = 0\n    for x in nums:\n        cur = max(0, cur + x)\n        best = max(best, cur)\n    return best\nprint(max_subarray([-4, -2, -7]))\n```',
        back: 'Bug: Initializes `best = 0` and clamps `cur >= 0`, returning `0` on all-negative arrays instead of `-2`.\n\nFix:\n```python\ncur = best = nums[0]\nfor x in nums[1:]:\n    cur = max(x, cur + x)\n    best = max(best, cur)\n```',
      },
      {
        front: 'Find the error in this right-rotation slice:\n\n```python\ndef rotate(nums, k):\n    return nums[-k:] + nums[:-k]\nprint(rotate([1, 2, 3], 5))\n```',
        back: 'Bug: Missing `k %= len(nums)`—when `k = 5 > 3`, `nums[-5:] + nums[:-5]` produces `[1, 2, 3]` instead of `[2, 3, 1]`.\n\nFix:\n```python\nk %= len(nums)\nreturn nums[-k:] + nums[:-k]\n```',
      },
      {
        front: 'Find the bug in this second-largest element finder:\n\n```python\ndef second_largest(nums):\n    m1 = m2 = float("-inf")\n    for x in nums:\n        if x > m1: m2 = m1; m1 = x\n        elif x > m2: m2 = x\n    return m2\nprint(second_largest([5, 5, 2]))\n```',
        back: 'Bug: Second `5` hits `elif x > m2`, returning `5` instead of distinct second largest `2`.\n\nFix with `elif m1 > x > m2:`:\n```python\nelif m1 > x > m2: m2 = x\n```',
      },
      {
        front: 'Find the error in this in-place array merge from index 0:\n\n```python\n# nums1 has extra trailing slots: [1, 3, 5, 0, 0], m=3, nums2=[2, 4], n=2\ni = j = k = 0\nwhile i < m and j < n:\n    if nums1[i] <= nums2[j]: nums1[k] = nums1[i]; i += 1\n    else: nums1[k] = nums2[j]; j += 1\n    k += 1\n```',
        back: 'Bug: Writing forward from index 0 overwrites unread elements in `nums1` (`3` and `5`)!\n\nFix by filling from the BACK (`k = m + n - 1` down to `0`).',
      },
      {
        front: 'Find the bug in this array deletion while iterating forward:\n\n```python\nnums = [2, 2, 3, 4]\nfor x in nums:\n    if x == 2: nums.remove(x)\nprint(nums)  # prints [2, 3, 4]!\n```',
        back: 'Bug: Removing from `nums` during forward iteration shifts indices left and skips the second `2`.\n\nFix with list comprehension or backward loop:\n```python\nnums = [x for x in nums if x != 2]\n```',
      },
      {
        front: 'Find the error in this Product Except Self division attempt:\n\n```python\ntotal = 1\nfor x in nums: total *= x\nreturn [total // x for x in nums]\n```',
        back: 'Error: Raises `ZeroDivisionError` whenever any element in `nums` is `0`.\n\nFix using two O(n) prefix and suffix accumulation passes without division.',
      },
      {
        front: 'Find the error in this `Move Zeroes` assignment:\n\n```python\nw = 0\nfor x in nums:\n    if x != 0: nums[w] = x; w += 1\n# missing zero-fill!\n```',
        back: 'Bug: Non-zeros were copied forward, leaving stale duplicates in `nums[w:]` instead of zeroes.\n\nFix by swapping `nums[w], nums[r] = nums[r], nums[w]` or zeroing `nums[w:] = [0] * (len(nums) - w)`.',
      },
      {
        front: 'Find the bug in this Boyer-Moore Majority Element call:\n\n```python\ndef majority(nums):\n    c = cnt = 0\n    for x in nums:\n        if cnt == 0: c = x\n        cnt += 1 if x == c else -1\n    return c\nprint(majority([1, 2, 3]))\n```',
        back: 'Bug: Assumes a majority (> n/2) always exists and returns `3` even though NO majority exists in `[1, 2, 3]`.\n\nAdd verification: `return c if nums.count(c) > len(nums) // 2 else None`.',
      },
      {
        front: 'Find the error in this sorted remove-duplicates helper:\n\n```python\ndef dedup(nums):\n    w = 0\n    for r in range(len(nums)):\n        if nums[r] != nums[w]: nums[w] = nums[r]; w += 1\n    return w\n```',
        back: 'Bug: Overwrites `nums[0]` immediately instead of keeping the first unique value and writing to `w + 1`.\n\nFix:\n```python\nw = 1\nfor r in range(1, len(nums)):\n    if nums[r] != nums[r - 1]: nums[w] = nums[r]; w += 1\n```',
      },
      {
        front: 'Find the complexity trap in this subarray-sum brute force:\n\n```python\nbest = 0\nfor i in range(len(nums)):\n    for j in range(i, len(nums)):\n        best = max(best, sum(nums[i:j+1]))\n```',
        back: 'Complexity Bug: Calling `sum(nums[i:j+1])` inside two nested loops turns it into `O(n³)`!\n\nUse Kadane’s `O(n)` scan (max subarray) or prefix sums + Hash Map (`O(n)` for Subarray Sum Equals K).',
      },
    ],
    quizQuestions: [
      {
        prompt: 'What is the time and auxiliary space complexity of the 3-reverse in-place array rotation algorithm?',
        codeSnippet: 'rev(0, n-1); rev(0, k-1); rev(k, n-1)',
        options: [
          'Time O(n), Space O(n)',
          'Time O(n log n), Space O(1)',
          'Time O(n), Space O(1)',
          'Time O(k * n), Space O(1)',
          'Time O(1), Space O(n)',
        ],
        correctIndex: 2,
        explanation: 'Each element is swapped at most twice across the reversals -> strict O(n) time and O(1) extra space.',
      },
      {
        prompt: 'Using Kadane’s Algorithm, what is the maximum subarray sum of `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`?',
        codeSnippet: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
        options: ['5', '6', '7', '4', '8'],
        correctIndex: 1,
        explanation: 'The contiguous subarray `[4, -1, 2, 1]` sums to `6`.',
      },
      {
        prompt: 'Why does merging `nums2` into the tail buffer of `nums1` fill backward from index `m + n - 1`?',
        codeSnippet: 'k = m + n - 1\nwhile j >= 0: ...',
        options: [
          'Because Python slices can only copy right-to-left',
          'So unread sorted values at the front of `nums1` are never overwritten',
          'To sort in descending order instead of ascending',
          'Because `list.insert` at the back is O(n)',
          'To reverse both arrays automatically',
        ],
        correctIndex: 1,
        explanation: 'The empty `0` buffer sits at indices `m..m+n-1`; writing into that trailing space preserves `nums1[0..m-1]`.',
      },
      {
        prompt: 'Which two elements make `[1, 2, 4, 5, 6]` after in-place deduplication keep length?',
        codeSnippet: 'w = 1\nfor r in range(1, len(nums)):\n    if nums[r] != nums[r - 1]:\n        nums[w] = nums[r]; w += 1',
        options: [
          'Input `[1, 1, 2, 4, 4, 5, 6]` returns `w = 5`',
          'Input `[1, 2, 4, 5, 6]` fails IndexError',
          'Returns `w = 0` on unique sorted arrays',
          'Unsorted arrays are deduplicated accurately without sorting',
          'Uses O(n) extra hash set memory',
        ],
        correctIndex: 0,
        explanation: 'Only distinct adjacent elements advance `w`, returning `5` for the 5 unique sorted values.',
      },
      {
        prompt: 'What does `missing_number([3, 0, 1])` return using XOR or Gauss sum?',
        codeSnippet: 'n = len(nums); print(n * (n + 1) // 2 - sum(nums))',
        options: ['0', '1', '2', '3', '4'],
        correctIndex: 2,
        explanation: '`3 * 4 // 2 = 6`, minus `3 + 0 + 1 = 4` leaves `2`.',
      },
    ],
  },

  // ==================== MODULE 4 ====================
  {
    title: 'String Manipulation, Sliding Substrings & KMP / Rabin-Karp / Z',
    subject: '4. Strings',
    curriculumTopic: 'KMP Algorithm',
    rawContent:
      'Strings cover creation/immutability, indexing/slicing, comparison/reversal, palindromes, anagrams, character frequency, duplicates, longest common prefix, longest substring without repeating characters, run-length string compression, naive pattern matching, KMP (LPS failure table), Rabin-Karp rolling hash, and Z Algorithm.',
    summary: `Strings in Python are immutable Unicode character sequences: every slice or concatenation allocates a new string object, so accumulating chunks inside a list and joining once via "".join(parts) guarantees O(n) construction instead of O(n²).

Classic interview problems revolve around two-pointer palindrome checks (\`l\`, \`r\`), 26-letter frequency arrays or \`Counter\` checks for anagrams and character counts, vertical scanning for Longest Common Prefix, and sliding-window hash maps for Longest Substring Without Repeating Characters.

Advanced linear-time pattern matching eliminates O(n * m) brute-force backtracking: KMP precomputes a Longest Proper Prefix-Suffix (LPS) table so the text pointer never rewinds; Rabin-Karp computes rolling polynomial hashes in O(1) per shift; and the Z Algorithm computes prefix-match lengths across \`pat + "$" + text\` in O(n + m) time.`,
    codeExample: `# KMP LPS Pattern Search + Longest Unique Substring Sliding Window
def kmp_find_all(text: str, pat: str) -> list[int]:
    lps = [0] * len(pat)
    j = 0
    for i in range(1, len(pat)):
        while j > 0 and pat[i] != pat[j]: j = lps[j - 1]
        if pat[i] == pat[j]: j += 1
        lps[i] = j
    hits, j = [], 0
    for i, ch in enumerate(text):
        while j > 0 and ch != pat[j]: j = lps[j - 1]
        if ch == pat[j]: j += 1
        if j == len(pat):
            hits.append(i - len(pat) + 1); j = lps[j - 1]
    return hits

def length_of_longest_unique(s: str) -> int:
    last, l, best = {}, 0, 0
    for r, ch in enumerate(s):
        if ch in last and last[ch] >= l:
            l = last[ch] + 1
        last[ch] = r
        best = max(best, r - l + 1)
    return best

print("KMP hits:", kmp_find_all("ababcabcab", "abc"))
print("Longest unique:", length_of_longest_unique("abcabcbb"))`,
    keyConcepts: [
      {
        term: 'Immutability & `"".join()`',
        definition: 'Characters inside a Python `str` cannot be mutated in place (`s[0] = "x"` fails); build arrays of chars and join once.',
        example: 'In-place compression writes onto a `list(chars)` buffer.',
        codeSnippet: 'chars = list(s); ...; return "".join(chars)',
      },
      {
        term: 'KMP LPS Failure Array (`O(n + m)`)',
        definition: '`lps[k]` stores the length of the longest proper prefix of `pat[:k+1]` also matching its suffix, skipping redundant checks.',
        example: 'After matching `"abab"` then failing on `"d"`, `j` jumps safely to `lps[3] = 2`.',
        codeSnippet: 'while j > 0 and ch != pat[j]: j = lps[j - 1]',
      },
      {
        term: 'Rabin-Karp Rolling Hash',
        definition: 'Polynomial hashes `(h * BASE + ord(ch)) % MOD` update in O(1) as the window slides across the text.',
        example: 'Check exact character equality (`text[i:i+m] == pat`) whenever hashes match to rule out collisions.',
        codeSnippet: 't_h = ((t_h - ord(left) * high) * B + ord(right)) % MOD',
      },
    ],
    takeaways: [
      'When using a sliding window with `last_seen[ch]`, ALWAYS check `last_seen[ch] >= left` so stale indices don’t push `left` backward!',
      'In KMP, reset `j = lps[j - 1]` after a match so overlapping occurrences aren’t missed.',
      'In Z Algorithm matching `pat + "$" + text`, choose a separator absent from both strings.',
    ],
    workedExamples: [
      {
        title: 'Run-Length String Compression (`"aaabb"` -> `"a3b2"`)',
        code: `def compress(s: str) -> str:\n    if not s: return ""\n    out, i = [], 0\n    while i < len(s):\n        j = i\n        while j < len(s) and s[j] == s[i]: j += 1\n        out.append(s[i] + (str(j - i) if j - i > 1 else ""))\n        i = j\n    return "".join(out)\nprint(compress("aabbbcccc"))`,
        output: `a2b3c4`,
        explanation: 'Two pointers count run length per distinct character in strict `O(n)` time.',
      },
      {
        title: 'Z Algorithm Prefix Matches in `O(n)`',
        code: `def z_array(s: str) -> list[int]:\n    n = len(s); z = [0] * n; l = r = 0\n    for i in range(1, n):\n        if i <= r: z[i] = min(r - i + 1, z[i - l])\n        while i + z[i] < n and s[z[i]] == s[i + z[i]]: z[i] += 1\n        if i + z[i] - 1 > r: l, r = i, i + z[i] - 1\n    return z\nprint(z_array("aabxaab"))`,
        output: `[0, 1, 0, 0, 3, 1, 0]`,
        explanation: '`z[4] = 3` shows `"aab"` at index 4 matches prefix `s[0:3]`.',
      },
      {
        title: 'Longest Common Prefix via Vertical Char Scan',
        code: `def longest_common_prefix(strs):\n    if not strs: return ""\n    for i, ch in enumerate(strs[0]):\n        for other in strs[1:]:\n            if i >= len(other) or other[i] != ch:\n                return strs[0][:i]\n    return strs[0]\nprint(longest_common_prefix(["flower", "flow", "flight"]))`,
        output: `fl`,
        explanation: 'Halts at the earliest differing column without sorting strings first.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does `left = max(left, last[ch] + 1)` prevent a bug in Longest Substring Without Repeating Characters?',
        code: '# s = "abba": at index 3 ("a"), last["a"] is 0 while left is already 2!',
        answer: 'Without `max(left, ...)` or checking `last[ch] >= left`, `left` would jump backward to `1` and re-include `"bb"`.',
        explanation: '`left` must strictly move monotonically forward.',
      },
      {
        question: 'What is `lps` array for pattern `"ababaca"`?',
        code: '# Proper prefixes matching suffixes of pat[:k+1]',
        answer: '[0, 0, 1, 2, 3, 0, 1]',
        explanation: 'Longest proper prefix-suffix lengths are `0,0,1("a"),2("ab"),3("aba"),0,1("a")`.',
      },
      {
        question: 'Why does Rabin-Karp verify `text[i:i+m] == pat` when hashes match?',
        code: 'if p_h == t_h and text[i:i+m] == pat:',
        answer: 'Modulo arithmetic can produce hash collisions between two distinct substrings.',
        explanation: 'Verifying substring equality makes the search 100% collision-proof.',
      },
    ],
    flashcards: [
      {
        front: 'Find the error in this Python string reversal/mutation code:\n\n```python\ns = "hello"\ns[0] = "H"\n```',
        back: 'Error: `TypeError: \'str\' object does not support item assignment`—strings are immutable.\n\nFix using slicing or a `list`:\n```python\ns = "H" + s[1:]\n```',
      },
      {
        front: 'Find the bug in this Longest Unique Substring code:\n\n```python\nlast, l, best = {}, 0, 0\nfor r, ch in enumerate("abba"):\n    if ch in last:\n        l = last[ch] + 1\n    last[ch] = r; best = max(best, r - l + 1)\nprint(best)  # outputs 3 ("bba")!\n```',
        back: 'Bug: When `r=3 ("a")`, `last["a"]=0 < l=2`, so `l` jumps BACKWARD to `1`, including `"bb"`!\n\nFix with `max`:\n```python\nif ch in last:\n    l = max(l, last[ch] + 1)\n```',
      },
      {
        front: 'Find the bug in this KMP match reset:\n\n```python\nif j == len(pat):\n    hits.append(i - len(pat) + 1)\n    j = 0  # BUG!\n```',
        back: 'Bug: Resetting `j = 0` skips overlapping pattern occurrences (like `"aa"` inside `"aaa"`).\n\nFix with `j = lps[j - 1]`:\n```python\nj = lps[j - 1]\n```',
      },
      {
        front: 'Find the bug in this Rabin-Karp rolling hash formula:\n\n```python\n# Using base=1 so hash = sum(ord(ch)) % MOD\nh = sum(ord(ch) for ch in s) % MOD\n```',
        back: 'Bug: With `base=1`, permutations like `"abc"` and `"cba"` have 100% collision rate.\n\nUse a prime base >= 131 (`h = (h * 131 + ord(ch)) % MOD`).',
      },
      {
        front: 'Find the bug in this Z-Algorithm initialization:\n\n```python\n# Inside Z-box (i <= r):\nz[i] = z[i - l]  # Forgot min(r - i + 1, ...)\n```',
        back: 'Bug: Copying `z[i - l]` past `r - i + 1` assumes uninspected characters beyond `r` match.\n\nFix:\n```python\nz[i] = min(r - i + 1, z[i - l])\n```',
      },
      {
        front: 'Find the bug in this anagram check:\n\n```python\ndef is_anagram(s, t):\n    return set(s) == set(t)\n```',
        back: 'Bug: `set` ignores character frequencies (`set("aab") == set("abb")` is `True`!).\n\nFix with `Counter(s) == Counter(t)` (O(n) time).',
      },
      {
        front: 'Find the bug in this palindrome cleaner:\n\n```python\n# Compare ignoring non-alphanumerics:\ns = "A man, a plan, a canal: Panama"\nprint(s.lower() == s.lower()[::-1])\n```',
        back: 'Bug: Spaces and punctuation (`","`, `":"`) weren’t stripped before comparing.\n\nFix:\n```python\nclean = [c.lower() for c in s if c.isalnum()]\nprint(clean == clean[::-1])\n```',
      },
      {
        front: 'Find the bug in this Z-algorithm pattern search string:\n\n```python\ncombined = pat + text\nz = compute_z(combined)\n```',
        back: 'Bug: Without a sentinel character absent from `pat` and `text`, matches can bleed across the boundary so `z[i] > len(pat)`.\n\nFix:\n```python\ncombined = pat + "$" + text\n```',
      },
      {
        front: 'Find the error in this `Longest Common Prefix` check:\n\n```python\nfor i in range(len(strs[0])):\n    for w in strs[1:]:\n        if w[i] != strs[0][i]: return strs[0][:i]\n```',
        back: 'Error: `IndexError` when a later string `w` is shorter than `strs[0]` (e.g., `["flower", "fl"]`).\n\nGuard `i >= len(w) or w[i] != strs[0][i]`.',
      },
      {
        front: 'Find the error in this character array building loop:\n\n```python\nres = ""\nfor ch in huge_text:\n    res = res + ch  # inside non-concat tight builder\n```',
        back: 'Best-Practice / Complexity Bug: Accumulating immutable strings can copy `O(n²)` memory.\n\nCollect in a list and join once (`"".join(buf)`) for guaranteed `O(n)`.',
      },
    ],
    quizQuestions: [
      {
        prompt: 'What is the time complexity of searching for pattern `P` (length m) in text `T` (length n) using KMP?',
        codeSnippet: '# Precompute LPS on P + single scan of T',
        options: ['O(n * m)', 'O(n + m)', 'O(n log m)', 'O(m²)', 'O(n * log n)'],
        correctIndex: 1,
        explanation: 'Computing LPS takes O(m) and matching over `T` advances in amortized O(n), totaling O(n + m).',
      },
      {
        prompt: 'What does `length_of_longest_unique("pwwkew")` return?',
        codeSnippet: 'print(length_of_longest_unique("pwwkew"))',
        options: ['2', '3', '4', '5', '1'],
        correctIndex: 1,
        explanation: 'The longest substring without repeating characters is `"wke"` (or `"kew"`), which has length `3`.',
      },
      {
        prompt: 'For pattern `"abcab"`, what is `lps[-1]` (last entry of the KMP LPS table)?',
        codeSnippet: '# Pattern = "abcab"',
        options: ['0', '1', '2', '3', '4'],
        correctIndex: 2,
        explanation: 'Longest proper prefix of `"abcab"` that is also a suffix is `"ab"`, of length `2`.',
      },
      {
        prompt: 'Which two algorithms share the same conceptual role as KMP (`O(n + m)` linear exact substring search)?',
        codeSnippet: '# Linear exact pattern matching',
        options: [
          'Z Algorithm and Boyer-Moore / Rabin-Karp (expected)',
          'Kadane’s Algorithm and Merge Sort',
          'Dijkstra and Bellman-Ford',
          'Floyd-Warshall and Quickselect',
          'Bubble Sort and Prim’s MST',
        ],
        correctIndex: 0,
        explanation: 'Both the Z Algorithm (`O(n+m)` worst-case) and Rabin-Karp (`O(n+m)` average rolling hash) solve exact pattern matching.',
      },
      {
        prompt: 'What is `"".join(s[i] for i in range(len(s)-1, -1, -1))` equivalent to on `"algo"`?',
        codeSnippet: 'print("algo"[::-1])',
        options: ['"algo"', '"ogla"', '"olga"', '"al"', 'IndexError'],
        correctIndex: 1,
        explanation: 'Step `-1` slicing reverses `"algo"` to `"ogla"` in C speed.',
      },
    ],
  },

  // ==================== MODULE 5 ====================
  {
    title: 'Linear Search, Binary Search Bounds, Rotated Arrays & Search on Answer',
    subject: '5. Searching Algorithms',
    curriculumTopic: 'Binary Search on Answer',
    rawContent:
      'Searching covers Linear Search O(n), Binary Search O(log n), Lower Bound (first >= x), Upper Bound (first > x), Search Insert Position, Search in Rotated Sorted Array, Find First and Last Position, Find Peak Element, Integer Square Root, and Binary Search on Answer over monotonic feasibility predicates.',
    summary: `Linear Search inspects unordered collections sequentially in O(n) time and O(1) space. When data—or the feasibility boolean predicate \`ok(mid)\` over an answer range—exhibits monotonicity, Binary Search halves the search space each iteration to converge in strictly O(log n) steps.

Precisely managing loop invariants separates clean O(log n) solutions from infinite loops: use half-open \`[lo, hi)\` (returning \`lo\` once \`lo == hi\` hits the boundary) for Lower Bound (first index \`nums[i] >= target\`, matching \`bisect.bisect_left\`), Upper Bound (first \`nums[i] > target\`, matching \`bisect.bisect_right\`), Peak Finding, and Binary Search on Answer.

Binary Search extends effortlessly beyond sorted arrays: in a Rotated Sorted Array, at least one half (\`[lo..mid]\` or \`[mid..hi]\`) is always sorted, letting you discard half each step; and for scheduling/capacity problems (e.g., Koko Eating Bananas, Ship Within D Days, Split Array Largest Sum), binary search the answer space \`[low, high]\` over monotonic \`feasible(mid)\`.`,
    codeExample: `# Lower Bound, Upper Bound, Rotated Search & Binary Search on Answer
import bisect

def lower_bound(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] >= target: hi = mid
        else: lo = mid + 1
    return lo  # Identical to bisect.bisect_left(nums, target)

def search_rotated(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target: return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]: hi = mid - 1
            else: lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]: lo = mid + 1
            else: hi = mid - 1
    return -1

print("LB of 4:", lower_bound([1, 2, 4, 4, 7], 4), bisect.bisect_left([1, 2, 4, 4, 7], 4))
print("Rotated 0:", search_rotated([4, 5, 6, 7, 0, 1, 2], 0))`,
    keyConcepts: [
      {
        term: 'Lower Bound vs Upper Bound',
        definition: '`lower_bound` finds first index `>= target`; `upper_bound` finds first index `> target`. Together they give `[lb, ub - 1]` and frequency `ub - lb`.',
        example: 'Count occurrences of `x` in sorted array in `O(log n)` via `bisect_right - bisect_left`.',
        codeSnippet: 'count = bisect_right(a, x) - bisect_left(a, x)',
      },
      {
        term: 'Binary Search on Answer',
        definition: 'Binary search integer interval `[min_ans, max_ans]` whenever `feasible(x)` switches monotonically (`False..False, True..True`).',
        example: 'Minimum ship capacity or eating speed finishing tasks within H hours.',
        codeSnippet: 'if feasible(mid): hi = mid\nelse: lo = mid + 1',
      },
      {
        term: 'Rotated Sorted Half-Check',
        definition: 'Compare `nums[lo] <= nums[mid]` to prove left half is sorted before checking if `target` sits strictly inside it.',
        example: 'Wait: use `<=` (not `<`) so 2-element slices `[3, 1]` treat `[3]` correctly as sorted left half.',
        codeSnippet: 'if nums[lo] <= nums[mid]: ...',
      },
    ],
    takeaways: [
      'Avoid infinite loops when shrinking to `hi = mid`: keep `while lo < hi:` and advance `lo = mid + 1`.',
      'When binary searching **maximum** feasible value (like integer `sqrt(x)`), either bias midpoint up `mid = (lo + hi + 1) // 2` or record `ans = mid; lo = mid + 1`.',
      'Check monotonicity BEFORE reaching for Binary Search on Answer—it fails on non-monotonic predicates.',
    ],
    workedExamples: [
      {
        title: 'First and Last Position Using Lower & Upper Bound',
        code: `from bisect import bisect_left, bisect_right\ndef search_range(nums, target):\n    l = bisect_left(nums, target)\n    if l == len(nums) or nums[l] != target: return [-1, -1]\n    return [l, bisect_right(nums, target) - 1]\nprint(search_range([5, 7, 7, 8, 8, 10], 8))`,
        output: `[3, 4]`,
        explanation: 'First checks presence at `bisect_left`, then `bisect_right - 1` locates the last match.',
      },
      {
        title: 'Find Peak Element in O(log n)',
        code: `def find_peak(nums):\n    lo, hi = 0, len(nums) - 1\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if nums[mid] > nums[mid + 1]: hi = mid\n        else: lo = mid + 1\n    return lo\nprint(find_peak([1, 2, 1, 3, 5, 6, 4]))`,
        output: `5`,
        explanation: 'Ascending slope guarantees a peak lies rightward; descending slope puts a peak at or left of `mid`.',
      },
      {
        title: 'Integer Square Root (`floor(sqrt(x))`) via Binary Search',
        code: `def my_sqrt(x: int) -> int:\n    lo, hi, ans = 0, x, 0\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if mid * mid <= x: ans = mid; lo = mid + 1\n        else: hi = mid - 1\n    return ans\nprint(my_sqrt(8), my_sqrt(16))`,
        output: `2 4`,
        explanation: 'Tracks largest `mid` with `mid² <= x` safely without floating-point precision loss.',
      },
    ],
    exampleQuestions: [
      {
        question: 'In `search_rotated`, why must we write `if nums[lo] <= nums[mid]:` instead of strict `<`?',
        code: 'nums = [3, 1]; target = 1',
        answer: 'When `lo = 0, hi = 1`, `mid = 0` so `lo == mid`. Using `<` falsely jumps to the right-sorted branch!',
        explanation: 'Inclusive `<=` recognizes single-element left half `[3]` cleanly.',
      },
      {
        question: 'What does `bisect_left([1, 3, 5, 6], 2)` return and how does it relate to Search Insert Position?',
        code: 'from bisect import bisect_left\nprint(bisect_left([1, 3, 5, 6], 2))',
        answer: 'Returns `1`, which is directly the Search Insert Position!',
        explanation: 'First index where `nums[i] >= target` is exact sorted insertion index.',
      },
      {
        question: 'When `while lo < hi:` searches max feasible value with `lo = mid` / `hi = mid - 1`, why use `(lo + hi + 1) // 2`?',
        code: '# Suppose lo = 4, hi = 5 and ok(4) is True',
        answer: 'Standard floor `(4 + 5) // 2 = 4` leaves `lo = 4` unchanged in an infinite loop!',
        explanation: 'Ceiling midpoint `(lo + hi + 1) // 2` yields `5`, shrinking `[4, 5]` cleanly.',
      },
    ],
    flashcards: [
      {
        front: 'Find the infinite-loop bug in this Lower Bound implementation:\n\n```python\nlo, hi = 0, len(nums)\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if nums[mid] < target: lo = mid\n    else: hi = mid\n```',
        back: 'Bug: When `lo + 1 == hi` and `nums[mid] < target`, `mid == lo`, so `lo = mid` stalls infinitely.\n\nFix by stepping past `mid`:\n```python\nif nums[mid] < target: lo = mid + 1\nelse: hi = mid\n```',
      },
      {
        front: 'Find the error in this `bisect_left` membership test:\n\n```python\ni = bisect.bisect_left(nums, target)\nreturn i  # Assumes target is present!\n```',
        back: 'Bug: `bisect_left` returns insertion index even if `target` is absent (`i == len(nums)` or `nums[i] != target`).\n\nFix:\n```python\nreturn i if i < len(nums) and nums[i] == target else -1\n```',
      },
      {
        front: 'Find the error in this Rotated Array Search condition:\n\n```python\nif nums[lo] < nums[mid]:  # strict <!\n    ...\n```',
        back: 'Bug: Fails on 2-element slices `[3, 1]` looking for `1` because `lo == mid` skips left-sorted check.\n\nFix with `<=`:\n```python\nif nums[lo] <= nums[mid]:\n```',
      },
      {
        front: 'Find the bug in this Search Range (`first and last position`) call:\n\n```python\nreturn [bisect_left(nums, t), bisect_right(nums, t)]\n```',
        back: 'Bug: `bisect_right` returns one index PAST the last occurrence (`first > t`), plus fails when `t` isn’t in `nums`.\n\nFix:\n```python\nl = bisect_left(nums, t)\nif l == len(nums) or nums[l] != t: return [-1, -1]\nreturn [l, bisect_right(nums, t) - 1]\n```',
      },
      {
        front: 'Find the out-of-bounds crash in this Peak Element binary search:\n\n```python\nlo, hi = 0, len(nums) - 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if nums[mid] > nums[mid + 1]: hi = mid - 1\n    else: lo = mid + 1\n```',
        back: 'Error: `IndexError` when `lo == hi == len(nums) - 1` evaluating `nums[mid + 1]`—plus `hi = mid - 1` can discard `mid` if `mid` WAS the peak!\n\nFix:\n```python\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if nums[mid] > nums[mid + 1]: hi = mid\n    else: lo = mid + 1\n```',
      },
      {
        front: 'Find the infinite loop in this ceiling-less max-feasible search:\n\n```python\nlo, hi = 1, 10\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if feasible(mid): lo = mid\n    else: hi = mid - 1\n```',
        back: 'Bug: When `hi = lo + 1` and `feasible(lo)` is `True`, `mid = lo` keeps `lo` frozen forever!\n\nFix by rounding `mid` UP:\n```python\nmid = (lo + hi + 1) // 2\n```',
      },
      {
        front: 'Find the runtime error in running Binary Search on unsorted input:\n\n```python\nnums = [5, 1, 9, 2]\nprint(bisect_left(nums, 2))  # expects 3, returns 1!\n```',
        back: 'Logic Error: Binary search requires monotonic (sorted or rotated-sorted) order; unsorted arrays violate halving assumptions.',
      },
      {
        front: 'Find the bug in this Search in Rotated Sorted Array WITH duplicates:\n\n```python\n# nums = [1, 0, 1, 1, 1], target = 0\nif nums[lo] <= nums[mid]: ...  # thinks [1..1] is all 1s!\n```',
        back: 'Bug: When `nums[lo] == nums[mid] == nums[hi]`, duplicates hide which half is sorted.\n\nShrink ambiguity boundaries first:\n```python\nif nums[lo] == nums[mid] == nums[hi]:\n    lo += 1; hi -= 1; continue\n```',
      },
      {
        front: 'Find the bug in this `hi` initialization for Lower Bound:\n\n```python\nlo, hi = 0, len(nums) - 1\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if nums[mid] >= target: hi = mid\n    else: lo = mid + 1\nreturn lo  # target > max(nums) returns len-1 instead of len!\n```',
        back: 'Bug: `hi = len(nums) - 1` clamps Search Insert Position at the last element instead of `len(nums)`.\n\nInitialize `hi = len(nums)` for half-open `[lo, hi)` bounds.',
      },
      {
        front: 'Find the floating-point overflow / precision pitfall in `sqrt(x)`:\n\n```python\ndef is_square(n: int) -> bool:\n    return int(n ** 0.5) ** 2 == n  # Fails for huge 53-bit+ ints!\n```',
        back: 'Precision Bug: IEEE-754 floats lose integer precision above `2^53`.\n\nUse integer binary search or `math.isqrt(n)`:\n```python\nimport math\nmath.isqrt(n) ** 2 == n\n```',
      },
    ],
    quizQuestions: [
      {
        prompt: 'What index does `bisect.bisect_right([1, 2, 2, 2, 5], 2)` return?',
        codeSnippet: 'bisect_right([1, 2, 2, 2, 5], 2)',
        options: ['1', '2', '3', '4', '5'],
        correctIndex: 3,
        explanation: '`bisect_right` returns the first index strictly greater than `2`, which is index `4` (value `5`).',
      },
      {
        prompt: 'Using Binary Search on `[1..1_000_000_000]`, roughly how many iterations are needed in the worst case?',
        codeSnippet: '# log2(10^9)',
        options: ['~10', '~30', '~1,000', '~31,622', '~500,000,000'],
        correctIndex: 1,
        explanation: '`2³⁰ ≈ 1.07 × 10⁹`, so at most 30 iterations locate any integer up to a billion.',
      },
      {
        prompt: 'Which search interval initialization allows Lower Bound to return `len(nums)` when `target` exceeds every element?',
        codeSnippet: 'while lo < hi: ... return lo',
        options: [
          'lo = 0, hi = len(nums) - 1',
          'lo = 1, hi = len(nums)',
          'lo = 0, hi = len(nums)',
          'lo = -1, hi = len(nums) - 1',
          'lo = 0, hi = len(nums) + 1',
        ],
        correctIndex: 2,
        explanation: 'Half-open `[0, len(nums))` converges to `len(nums)` naturally when all elements are `< target`.',
      },
      {
        prompt: 'What is the worst-case time complexity of Search in Rotated Sorted Array WITH many duplicate values (`[1, 1, 1, 0, 1]`)?',
        codeSnippet: 'if nums[lo] == nums[mid] == nums[hi]: lo += 1; hi -= 1',
        options: ['O(1)', 'O(log n)', 'O(sqrt(n))', 'O(n)', 'O(n log n)'],
        correctIndex: 3,
        explanation: 'When all elements match except one outlier, boundary shrinking can degrade worst case to `O(n)`.',
      },
      {
        prompt: 'In Binary Search on Answer (e.g., Koko Eating Bananas), what property MUST `feasible(speed)` obey?',
        codeSnippet: '# Check speed in [1, max(piles)]',
        options: [
          'It must oscillate True/False randomly',
          'It must be monotonic (all False then all True, or vice versa)',
          'Input array must already be sorted first',
          'Speeds must all be powers of two',
          'Greedy sum of speeds must equal hours',
        ],
        correctIndex: 1,
        explanation: 'Monotonic feasibility guarantees discarding half the answer range never discards the boundary transition.',
      },
    ],
  },
];
