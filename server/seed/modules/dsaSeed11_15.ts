import type { ModuleSeedSpec } from './dsaSeedTypes.ts';

export const DSA_SEED_MODULES_11_15: ModuleSeedSpec[] = [
  // ==================== MODULE 11 ====================
  {
    title: 'Recursion Trees, Stack Frames & Backtracking Search',
    subject: '11. Recursion and Backtracking',
    curriculumTopic: 'Subsets',
    rawContent:
      'Recursion covers base condition, recursive calls, recursion tree visualization, call stack memory, tail recursion, and recursion vs iteration. Backtracking builds candidate states incrementally and prunes/undoes choices for Subsets, Permutations, Combinations, N-Queens, Sudoku Solver, Rat in a Maze, Word Search, and Combination Sum.',
    summary: `Recursion breaks a problem into smaller self-similar subproblems rooted in an explicit base condition and monitored by call-stack memory depth. Drawing the recursion tree makes both branching factor and depth transparent—revealing why naive recursion blows up to O(2^n) or O(n!) unless pruned or memoized, and when an explicit iterative stack avoids Python's ~1000-frame RecursionError.

Backtracking systematically explores decision trees by choosing an option, recursing into the next index or board coordinate, and undoing the state mutation (popping from \`path\`, restoring a board cell, or clearing column/diagonal sets) upon returning. Copying snapshots (\`res.append(path.copy())\`) before backtracking avoids aliasing bugs where every result shares one mutated list.

Mastering take/skip recursion (Subsets), index loops without reuse or with reuse (Combinations, Combination Sum), swap/used-set permutations, and constraint sets (N-Queens, Sudoku Solver, Word Search, Rat in a Maze) unlocks virtually all combinatorial search interview problems.`,
    codeExample: `# Backtracking: Subsets, Combination Sum & N-Queens Pruning
def subsets(nums: list[int]) -> list[list[int]]:
    res, path = [], []
    def dfs(i: int) -> None:
        if i == len(nums):
            res.append(path.copy())
            return
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        dfs(i + 1)
    dfs(0)
    return res

def combination_sum(candidates: list[int], target: int) -> list[list[int]]:
    res, path = [], []
    def dfs(start: int, rem: int) -> None:
        if rem == 0:
            res.append(path.copy())
            return
        for i in range(start, len(candidates)):
            if candidates[i] <= rem:
                path.append(candidates[i])
                dfs(i, rem - candidates[i])   # i allows reuse
                path.pop()
    dfs(0, target)
    return res

print("Subsets [1,2]:", subsets([1, 2]))
print("CombSum [2,3,6,7], 7:", combination_sum([2, 3, 6, 7], 7))`,
    keyConcepts: [
      {
        term: 'Snapshot Before Returning (`path.copy()`)',
        definition:
          'Because `path` is mutated in-place across the entire recursion tree, storing `res.append(path)` saves a reference that becomes `[]` when backtracking finishes.',
        example: 'Always use `res.append(path[:])` or `res.append(path.copy())` at base cases.',
        codeSnippet: 'if i == len(nums): res.append(path.copy()); return',
      },
      {
        term: 'O(1) Diagonal Constraints in N-Queens',
        definition:
          'Cells sharing main diagonals share constant `row - col`, while anti-diagonals share constant `row + col`.',
        example: 'Track `cols`, `diag1`, and `diag2` sets instead of scanning the board each placement.',
        codeSnippet: 'if c in cols or (r - c) in d1 or (r + c) in d2: continue',
      },
      {
        term: 'Call Stack Depth & Tail Recursion',
        definition:
          'Python does NOT eliminate tail recursion, so O(n) recursive depth consumes O(n) stack frames and hits `RecursionError` near 1000 calls.',
        example: 'Convert deep linear recursion into a `while` loop whenever inputs exceed a few hundred elements.',
        codeSnippet: 'while node: ans += node.val; node = node.next',
      },
    ],
    takeaways: [
      'Always copy `path` (`path.copy()`) when appending a valid subset, permutation, or combination.',
      'Restore board markers (`board[r][c] = saved`) immediately after DFS explores neighbors in Word Search / Rat in a Maze.',
      'Sort candidates first and break early (`if candidates[i] > rem: break`) to prune Combination Sum branches cleanly.',
    ],
    workedExamples: [
      {
        title: 'Permutations with Boolean `used` Array',
        code: `def permute(nums: list[int]) -> list[list[int]]:\n    res, path, used = [], [], [False] * len(nums)\n    def dfs():\n        if len(path) == len(nums):\n            res.append(path.copy()); return\n        for i in range(len(nums)):\n            if used[i]: continue\n            used[i] = True; path.append(nums[i])\n            dfs()\n            path.pop(); used[i] = False\n    dfs(); return res\n\nprint(permute([1, 2, 3]))`,
        output: `[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]`,
        explanation: 'Tracks chosen indices with `used` and undoes both `path` and `used[i]` on backtrack.',
      },
      {
        title: 'Count Valid N-Queens Boards with Column/Diagonal Sets',
        code: `def total_n_queens(n: int) -> int:\n    cols, d1, d2 = set(), set(), set()\n    def dfs(r: int) -> int:\n        if r == n: return 1\n        ans = 0\n        for c in range(n):\n            if c in cols or (r - c) in d1 or (r + c) in d2: continue\n            cols.add(c); d1.add(r - c); d2.add(r + c)\n            ans += dfs(r + 1)\n            cols.remove(c); d1.remove(r - c); d2.remove(r + c)\n        return ans\n    return dfs(0)\n\nprint(total_n_queens(4))`,
        output: `2`,
        explanation: 'Row-by-row placement with three O(1) conflict sets avoids all NxN threat scans.',
      },
      {
        title: 'Word Search on a 2D Grid with In-Place Mark & Restore',
        code: `def exist(board: list[list[str]], word: str) -> bool:\n    R, C = len(board), len(board[0])\n    def dfs(r: int, c: int, k: int) -> bool:\n        if k == len(word): return True\n        if not (0 <= r < R and 0 <= c < C) or board[r][c] != word[k]: return False\n        ch, board[r][c] = board[r][c], "#"\n        found = any(dfs(r+dr, c+dc, k+1) for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)))\n        board[r][c] = ch\n        return found\n    return any(dfs(r, c, 0) for r in range(R) for c in range(C))\n\nprint(exist([["A","B"],["C","D"]], "ABDC"))`,
        output: `True`,
        explanation: 'Marks visited cell `#` temporarily and restores `ch` so sibling DFS branches still see it.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does `res.append(path)` produce empty lists `[ [], [], ... ]` after backtracking?',
        code: `res.append(path)  # vs res.append(path.copy())`,
        answer: 'All entries reference the same list object that gets popped empty',
        explanation: 'Every `path.pop()` mutates the shared reference stored in `res` unless a shallow copy is saved.',
      },
      {
        question: 'In Combination Sum without duplicates, what distinguishes `dfs(i, rem - x)` from `dfs(i + 1, rem - x)`?',
        code: `dfs(i, rem - candidates[i])`,
        answer: '`i` allows reusing the same candidate multiple times; `i + 1` uses each index at most once',
        explanation: 'Passing `start = i` keeps the current index eligible, whereas `i + 1` enforces strictly increasing indices.',
      },
      {
        question: 'Does Python optimize tail-recursive functions to O(1) stack space?',
        code: `def tail(n, acc=0): return acc if n == 0 else tail(n - 1, acc + n)`,
        answer: 'No — Python keeps every stack frame and still hits RecursionError',
        explanation: 'CPython intentionally preserves full tracebacks and does not perform Tail Call Optimization (TCO).',
      },
    ],
    flashcards: [
      {
        front: `Find the error in this Python recursion function:

\`\`\`python
def factorial(n):
    return n * factorial(n - 1)
print(factorial(5))
\`\`\``,
        back: `Missing base case! Without \`if n <= 1: return 1\`, recursion never terminates and raises \`RecursionError\`.`,
      },
      {
        front: `Find the error in this Python Subsets backtracking code:

\`\`\`python
def subsets(nums):
    res, path = [], []
    def dfs(i):
        if i == len(nums):
            res.append(path)
            return
        path.append(nums[i]); dfs(i + 1); path.pop(); dfs(i + 1)
    dfs(0)
    return res
print(subsets([1, 2]))
\`\`\``,
        back: `Reference aliasing bug! \`res.append(path)\` appends references to the single mutated \`path\`, returning \`[[], [], [], []]\`. Use \`res.append(path.copy())\`.`,
      },
      {
        front: `Find the error in this Python Permutations backtracking code:

\`\`\`python
def permute(nums):
    res, path, used = [], [], [False] * len(nums)
    def dfs():
        if len(path) == len(nums):
            res.append(path[:]); return
        for i in range(len(nums)):
            if used[i]: continue
            used[i] = True
            path.append(nums[i])
            dfs()
            path.pop()
    dfs()
    return res
\`\`\``,
        back: `Missing undo step for \`used[i]\`! After \`path.pop()\`, you must reset \`used[i] = False\`, otherwise indices stay locked and almost all permutations are skipped.`,
      },
      {
        front: `Find the error in this Python Combinations generator:

\`\`\`python
def combine(n, k):
    res, path = [], []
    def dfs(start):
        if len(path) == k:
            res.append(path[:]); return
        for x in range(1, n + 1):
            path.append(x); dfs(x + 1); path.pop()
    dfs(1); return res
\`\`\``,
        back: `Loop ignores \`start\` by iterating \`range(1, n + 1)\`, creating duplicates and self-reuse like \`[1, 1]\`. Iterate \`range(start, n + 1)\`.`,
      },
      {
        front: `Find the error in this Python Word Search DFS:

\`\`\`python
def search(board, r, c, word, k):
    if k == len(word): return True
    if r < 0 or c < 0 or r >= len(board) or c >= len(board[0]) or board[r][c] != word[k]:
        return False
    board[r][c] = '#'
    return any(search(board, r+dr, c+dc, word, k+1) for dr, dc in [(1,0),(-1,0),(0,1),(0,-1)])
\`\`\``,
        back: `No board restoration! Leaving \`board[r][c] = '#'\` when returning \`False\` corrupts the grid for other paths starting elsewhere. Save the char and restore \`board[r][c] = saved\`.`,
      },
      {
        front: `Find the error in this Python N-Queens diagonal check:

\`\`\`python
if c in cols or (r - c) in diag1 or (r - c) in diag2:
    continue
\`\`\``,
        back: `Both diagonal checks use \`r - c\`! Anti-diagonals are identified by \`r + c\`, not \`r - c\`. Check \`(r + c) in diag2\`.`,
      },
      {
        front: `Find the error in this Python Combination Sum (infinite loop bug):

\`\`\`python
def comb_sum(nums, target):
    res, path = [], []
    def dfs(i, rem):
        if rem == 0: res.append(path[:]); return
        for j in range(i, len(nums)):
            path.append(nums[j])
            dfs(j, rem - nums[j])
            path.pop()
    dfs(0, target); return res
\`\`\``,
        back: `Missing \`if rem < 0: return\` (or \`if nums[j] <= rem:\`) guard! \`rem\` goes negative forever and raises \`RecursionError\`.`,
      },
      {
        front: `Find the error in this Python Subset Sum with negative recursion parameter:

\`\`\`python
def count_down(n):
    if n == 0:
        return 0
    return 1 + count_down(n - 2)
print(count_down(5))
\`\`\``,
        back: `Base case only catches \`n == 0\`, so odd inputs step \`5 -> 3 -> 1 -> -1 -> -3 ...\` indefinitely! Guard with \`if n <= 0: return 0\`.`,
      },
      {
        front: `Find the error in this Python Rat in a Maze path collector:

\`\`\`python
def maze(grid, r, c, path):
    if r == len(grid)-1 and c == len(grid[0])-1:
        return [path]
    if grid[r][c] == 0:
        return []
    return maze(grid, r+1, c, path+"D") + maze(grid, r, c+1, path+"R")
\`\`\``,
        back: `Missing bounds check (\`r < 0 or c < 0 or r >= R or c >= C\`) before indexing \`grid[r][c]\`, causing \`IndexError\` when stepping off the bottom or right edge.`,
      },
      {
        front: `Find the error in this Python Fibonacci recursion thinking it runs in O(n):

\`\`\`python
def fib(n):
    if n <= 1: return n
    return fib(n - 1) + fib(n - 2)
\`\`\``,
        back: `Without memoization (\`@lru_cache\` or DP table), each call branches into 2 overlapping calls, causing O(2^n) exponential runtime that hangs for n >= 40.`,
      },
    ],
    quizDifficulty: 'Intermediate',
    quizQuestions: [
      {
        prompt: 'What does `subsets([1, 2])` produce if `res.append(path)` is written WITHOUT `.copy()`?',
        codeSnippet:
          'res, path = [], []\ndef dfs(i):\n    if i == len(nums): res.append(path); return\n    path.append(nums[i]); dfs(i + 1); path.pop(); dfs(i + 1)',
        options: [
          '[[1, 2], [1], [2], []]',
          '[[], [], [], []]',
          '[[1, 2], [1, 2], [1, 2], [1, 2]]',
          'Raises TypeError',
          '[[1], [2]]',
        ],
        correctIndex: 1,
        explanation:
          'All appended references point to the single `path` list, which becomes empty once all `path.pop()` calls finish.',
      },
      {
        prompt: 'Which two invariants uniquely identify main diagonals and anti-diagonals in N-Queens?',
        codeSnippet: '# Place queen at (r, c)',
        options: [
          'r * c and r // c',
          'r - c and r + c',
          'r % c and c % r',
          'r ^ c and r | c',
          'min(r, c) and max(r, c)',
        ],
        correctIndex: 1,
        explanation:
          'Row minus column (`r - c`) is constant along main diagonals (top-left to bottom-right), while `r + c` is constant along anti-diagonals.',
      },
      {
        prompt: 'What is the time complexity of generating all permutations of `n` distinct integers?',
        codeSnippet: 'def permute(nums): ... # n distinct items',
        options: ['O(n log n)', 'O(n^2)', 'O(2^n)', 'O(n * n!)', 'O(log n)'],
        correctIndex: 3,
        explanation:
          'There are `n!` permutations, and copying each length-`n` permutation into the output takes `O(n)` work, yielding `O(n * n!)`.',
      },
      {
        prompt: 'Why must Word Search restore `board[r][c] = original_char` after returning from recursive neighbor calls?',
        codeSnippet: 'temp = board[r][c]\nboard[r][c] = "#"\n...\nboard[r][c] = temp',
        options: [
          'To compress the grid into 1D',
          'Because other candidate paths starting elsewhere may still legally traverse cell (r, c)',
          'Because Python strings are mutable',
          'To enforce tail-call optimization',
          'To sort characters alphabetically',
        ],
        correctIndex: 1,
        explanation:
          'Marking `#` prevents cycles within the active DFS path, while restoring allows unrelated future branches to reuse the cell.',
      },
      {
        prompt: 'How does Python handle tail-recursive functions with depth 5000 by default?',
        codeSnippet: 'def walk(n): return 0 if n == 0 else walk(n - 1)\nwalk(5000)',
        options: [
          'Compiles them to an O(1)-space while loop automatically',
          'Raises RecursionError because CPython does not optimize tail calls',
          'Returns None silently at depth 1000',
          'Switches to multiprocessing',
          'Caches all frames on disk',
        ],
        correctIndex: 1,
        explanation:
          'CPython maintains stack frames for clear tracebacks and raises `RecursionError` past the recursion limit (~1000).',
      },
    ],
  },

  // ==================== MODULE 12 ====================
  {
    title: 'Binary Tree Properties, DFS/BFS Traversals, Height, Diameter & LCA',
    subject: '12. Trees',
    curriculumTopic: 'Diameter of Tree',
    rawContent:
      'Trees cover tree terminology, binary trees, full, complete, perfect, and balanced binary trees, node representation, Preorder/Inorder/Postorder DFS traversals, Level Order BFS traversal, Height, Diameter, Lowest Common Ancestor, Check Symmetric Tree, and Maximum Path Sum.',
    summary: `Trees model hierarchical relationships without cycles. Every Binary Tree node stores \`val\`, \`left\`, and \`right\` pointers, and structural invariants matter: a Full Binary Tree has 0 or 2 children per node, a Complete Binary Tree fills levels left-to-right (powering array heaps), a Perfect Binary Tree fills all 2^h - 1 nodes, and a Balanced Binary Tree bounds left/right height difference to <= 1 so operations stay O(log n).

Traversals fall into two complementary families: DFS (Preorder root-left-right, Inorder left-root-right, Postorder left-right-root) solved recursively or with an explicit stack, and Level Order BFS using \`collections.deque\` snapshotting \`len(q)\` per depth layer.

Classic postorder tree-DP problems—Height, Diameter, Balanced Check, and Maximum Path Sum—compute two roles per node: what the node returns upward as a single downward chain vs the V-shaped path passing through the node that updates a global best answer. Lowest Common Ancestor (LCA) finds the deepest node whose subtrees contain both targets \`p\` and \`q\`.`,
    codeExample: `# Binary Tree Traversals, Diameter (O(n)) & Lowest Common Ancestor
from collections import deque

class TreeNode:
    def __init__(self, val: int, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def level_order(root: TreeNode | None) -> list[list[int]]:
    if not root:
        return []
    res, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        res.append(level)
    return res

def diameter(root: TreeNode | None) -> int:
    best = 0
    def height(node: TreeNode | None) -> int:
        nonlocal best
        if not node:
            return 0
        lh, rh = height(node.left), height(node.right)
        best = max(best, lh + rh)
        return 1 + max(lh, rh)
    height(root)
    return best`,
    keyConcepts: [
      {
        term: 'Return Chain vs Global Best Path',
        definition:
          'In Diameter and Maximum Path Sum, a node updates `best` using BOTH children (`lh + rh` or `val + max(0,l) + max(0,r)`), while returning ONLY ONE branch upward to its parent.',
        example: 'Paths cannot fork twice when extending upward into a parent.',
        codeSnippet: 'best = max(best, l + r + node.val); return node.val + max(l, r)',
      },
      {
        term: 'Level Order Snapshot `for _ in range(len(q))`',
        definition:
          'Freezing the queue length at the top of each BFS outer iteration cleanly groups nodes by tree depth.',
        example: 'Appended children wait in the queue for the next level loop.',
        codeSnippet: 'for _ in range(len(q)): node = q.popleft()',
      },
      {
        term: 'Lowest Common Ancestor (LCA)',
        definition:
          'If `root` matches `p` or `q` (or `None`), return `root`. Otherwise recurse left & right; if both are non-null, `root` is the split point (LCA).',
        example: 'Runs in O(n) time without needing parent pointers.',
        codeSnippet: 'return root if (left and right) else (left or right)',
      },
    ],
    takeaways: [
      'Preorder serializes/copies structure; Inorder visits BST keys sorted; Postorder frees/aggregates bottom-up.',
      'Clamp negative child contributions with `max(0, dfs(child))` in Maximum Path Sum.',
      'For `Symmetric Tree`, mirror helper checks `(a.val == b.val) and mirror(a.left, b.right) and mirror(a.right, b.left)`.',
    ],
    workedExamples: [
      {
        title: 'Iterative Inorder Traversal Using Explicit Stack',
        code: `def inorder(root):\n    res, stack, cur = [], [], root\n    while cur or stack:\n        while cur:\n            stack.append(cur)\n            cur = cur.left\n        cur = stack.pop()\n        res.append(cur.val)\n        cur = cur.right\n    return res`,
        output: `# Returns [left ..., root.val, right ...] in O(n) time, O(h) space`,
        explanation: 'Drives `cur` down the left spine, pops, records, then steps into `cur.right`.',
      },
      {
        title: 'Maximum Path Sum Across Any Binary Tree Nodes',
        code: `def max_path_sum(root) -> int:\n    best = float("-inf")\n    def gain(node) -> int:\n        nonlocal best\n        if not node: return 0\n        lg = max(0, gain(node.left))\n        rg = max(0, gain(node.right))\n        best = max(best, node.val + lg + rg)\n        return node.val + max(lg, rg)\n    gain(root)\n    return int(best)`,
        output: `# Handles negative node values cleanly by returning best`,
        explanation: 'Starts `best` at `-inf` (so single-negative-node trees work) while clamping child gains at `0`.',
      },
      {
        title: 'Check Symmetric Binary Tree Recursively',
        code: `def is_symmetric(root) -> bool:\n    def mirror(a, b) -> bool:\n        if not a and not b: return True\n        if not a or not b or a.val != b.val: return False\n        return mirror(a.left, b.right) and mirror(a.right, b.left)\n    return True if not root else mirror(root.left, root.right)`,
        output: `# True iff left and right subtrees are mirror reflections`,
        explanation: 'Matches outer children `(a.left, b.right)` and inner children `(a.right, b.left)`.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does naive Diameter calling `height(root.left) + height(root.right)` inside every node take O(n^2)?',
        code: `return max(height(root.left) + height(root.right), diam(root.left), diam(root.right))`,
        answer: 'Each node recomputes subtree heights repeatedly on skewed trees',
        explanation: 'Computing height bottom-up in a single postorder pass computes Diameter in O(n).',
      },
      {
        question: 'In Maximum Path Sum, why should `best` be initialized to `float("-inf")` instead of `0`?',
        code: `# Tree with single node val = -3`,
        answer: 'An all-negative tree has a negative maximum path sum (e.g. -3), not 0',
        explanation: 'Since a valid path must contain at least one node, starting at `-inf` avoids falsely returning `0`.',
      },
      {
        question: 'Which traversal order visits children before their parent node?',
        code: `# left -> right -> root`,
        answer: 'Postorder traversal',
        explanation: 'Postorder finishes both left and right subtrees before processing `root`, ideal for height/deletion/DP.',
      },
    ],
    flashcards: [
      {
        front: `Find the error in this Python Binary Tree height function:

\`\`\`python
def height(root):
    if not root:
        return 0
    return max(height(root.left), height(root.right))
\`\`\``,
        back: `Forgot \`+ 1\`! Without \`1 + max(...)\`, every non-empty tree always returns \`0\`.`,
      },
      {
        front: `Find the error in this Python Level Order BFS code:

\`\`\`python
from collections import deque
def level_order(root):
    res, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            n = q.popleft()
            level.append(n.val)
            q.append(n.left); q.append(n.right)
        res.append(level)
    return res
\`\`\``,
        back: `Two bugs: fails when \`root is None\`, and appends \`None\` children directly to \`q\`, raising \`AttributeError: 'NoneType' object has no attribute 'val'\`. Check \`if not root: return []\` and \`if n.left: ...\`.`,
      },
      {
        front: `Find the error in this Python Symmetric Tree checker:

\`\`\`python
def mirror(a, b):
    if not a and not b: return True
    if not a or not b or a.val != b.val: return False
    return mirror(a.left, b.left) and mirror(a.right, b.right)
\`\`\``,
        back: `This checks structural *identity*, not *mirror symmetry*! Compare \`mirror(a.left, b.right) and mirror(a.right, b.left)\`.`,
      },
      {
        front: `Find the error in this Python Maximum Path Sum function:

\`\`\`python
def max_path_sum(root):
    best = 0
    def gain(n):
        nonlocal best
        if not n: return 0
        l, r = max(0, gain(n.left)), max(0, gain(n.right))
        best = max(best, n.val + l + r)
        return n.val + max(l, r)
    gain(root)
    return best
\`\`\``,
        back: `Initializing \`best = 0\` returns \`0\` for a single-node tree \`TreeNode(-5)\` instead of \`-5\`. Initialize \`best = float("-inf")\`.`,
      },
      {
        front: `Find the error in this Python Max Path Sum return statement:

\`\`\`python
best = max(best, node.val + l + r)
return node.val + l + r
\`\`\``,
        back: `Returning \`node.val + l + r\` sends a forked path back to the parent! A parent can only extend ONE straight branch: \`return node.val + max(l, r)\`.`,
      },
      {
        front: `Find the error in this Python Diameter helper:

\`\`\`python
def diameter(root):
    best = 0
    def dfs(n):
        nonlocal best
        if not n: return 0
        l, r = dfs(n.left), dfs(n.right)
        best = max(best, l + r)
        return 1 + l + r
\`\`\``,
        back: `Return value computes node count/sum \`1 + l + r\` instead of subtree height \`1 + max(l, r)\`.`,
      },
      {
        front: `Find the error in this Python LCA logic:

\`\`\`python
def lca(root, p, q):
    if not root or root == p or root == q:
        return root
    left = lca(root.left, p, q)
    right = lca(root.right, p, q)
    return left if left else right
\`\`\``,
        back: `If BOTH \`left\` and \`right\` are non-null, \`p\` and \`q\` are in opposite subtrees, so \`root\` itself is the LCA! Write \`return root if (left and right) else (left or right)\`.`,
      },
      {
        front: `Find the error in this Python Iterative Preorder stack loop:

\`\`\`python
stack = [root]
while stack:
    node = stack.pop()
    res.append(node.val)
    if node.left: stack.append(node.left)
    if node.right: stack.append(node.right)
\`\`\``,
        back: `LIFO stack pops the most recently pushed child! Pushing \`left\` then \`right\` visits \`right\` before \`left\`. Push \`node.right\` first, then \`node.left\`.`,
      },
      {
        front: `Find the error in this Python Complete Binary Tree check:

\`\`\`python
# Checking if tree is Complete Binary Tree
# Sees None node while queue still has items:
if not node:
    seen_null = True
    continue
\`\`\``,
        back: `Forgetting to reject non-null nodes *after* \`seen_null\` becomes \`True\`! In a Complete Binary Tree, once any \`None\` child appears in BFS, no non-null node may follow it (\`if seen_null: return False\`).`,
      },
      {
        front: `Find the error in this Python Balanced Binary Tree O(n) check:

\`\`\`python
def height_or_bad(node):
    if not node: return 0
    l, r = height_or_bad(node.left), height_or_bad(node.right)
    if abs(l - r) > 1: return -1
    return 1 + max(l, r)
\`\`\``,
        back: `Missing propagation \`if l == -1 or r == -1: return -1\`! Without checking \`-1\`, \`abs(l - r)\` compares \`-1\` with a positive height and can mask an unbalanced lower subtree.`,
      },
    ],
    quizDifficulty: 'Intermediate',
    quizQuestions: [
      {
        prompt: 'Which traversal visits nodes in Left -> Root -> Right order?',
        codeSnippet: '# dfs(node.left); visit(node); dfs(node.right)',
        options: ['Preorder', 'Inorder', 'Postorder', 'Level Order', 'Reverse Preorder'],
        correctIndex: 1,
        explanation:
          'Inorder traversal processes the left subtree, then the current root, then the right subtree.',
      },
      {
        prompt: 'In an iterative Preorder traversal using a stack, why is `node.right` pushed BEFORE `node.left`?',
        codeSnippet: 'if node.right: stack.append(node.right)\nif node.left: stack.append(node.left)',
        options: [
          'To sort the tree descending',
          'Because a LIFO stack pops the left child first when pushed second',
          'To convert the tree to a queue',
          'To avoid recursion limits on balanced trees of size 3',
          'Because Python forbids pushing left first',
        ],
        correctIndex: 1,
        explanation:
          'Stacks are Last-In, First-Out: pushing `left` last ensures `left` is popped and visited immediately after `root`.',
      },
      {
        prompt: 'Which binary tree type has every level completely filled except possibly the last, which fills strictly from left to right?',
        codeSnippet: '# Root at index 0, left=2*i+1, right=2*i+2 without gaps',
        options: [
          'Skewed Binary Tree',
          'Strict Binary Tree with gaps',
          'Complete Binary Tree',
          'Degenerate Tree',
          'Threaded Binary Tree',
        ],
        correctIndex: 2,
        explanation:
          'A Complete Binary Tree fills levels top-to-bottom and left-to-right, allowing compact array indexing for heaps.',
      },
      {
        prompt: 'When `lca(root, p, q)` gets non-null results from both `left` and `right` recursive calls, what must it return?',
        codeSnippet: 'left = lca(root.left, p, q)\nright = lca(root.right, p, q)',
        options: ['None', 'left', 'right', 'root', 'p.val + q.val'],
        correctIndex: 3,
        explanation:
          'Receiving non-null from both sides means `p` resides in one subtree and `q` in the other, making `root` their Lowest Common Ancestor.',
      },
      {
        prompt: 'What is the time complexity of bottom-up Diameter computation in a Binary Tree of `n` nodes?',
        codeSnippet: 'def height(n): ... # updates best = max(best, lh + rh)',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n^2)'],
        correctIndex: 2,
        explanation:
          'Each node is visited once in postorder traversal, doing O(1) work per node for O(n) total time.',
      },
    ],
  },

  // ==================== MODULE 13 ====================
  {
    title: 'BST Search, Insertion, Deletion, Bounds Validation & Kth Order Queries',
    subject: '13. Binary Search Trees (BST)',
    curriculumTopic: 'Validate BST',
    rawContent:
      'Binary Search Trees cover BST invariant and properties, search, insertion, deletion (0, 1, or 2 children using inorder successor), minimum and maximum keys, Validate BST via interval bounds, Kth Smallest Element, Kth Largest Element, LCA in BST, and Convert Sorted Array to Height-Balanced BST.',
    summary: `A Binary Search Tree enforces a global ordering invariant: for every node \`x\`, ALL keys in \`x.left\` are strictly smaller than \`x.val\` and ALL keys in \`x.right\` are strictly larger than \`x.val\`. This global rule makes Search, Insert, Min/Max, and BST LCA run in O(h) time (O(log n) when balanced, O(n) if skewed).

Common pitfalls center on two spots: BST Validation and Deletion. Checking only \`left.val < node.val < right.val\` fails when a grandchild violates an ancestor's bound—so pass \`(low, high)\` bounds down recursively or verify an Inorder traversal is strictly increasing. Deletion handles 0/1 child via direct replacement and 2 children by swapping in the inorder successor (minimum of \`node.right\`) then deleting that successor recursively.

Order queries also become crisp: Kth Smallest walks Inorder stopping at \`k\`; Kth Largest walks Reverse Inorder (Right -> Root -> Left); BST LCA follows whichever direction both \`p\` and \`q\` share until they split; and Sorted Array to Balanced BST picks \`mid = (l + r) // 2\` recursively in O(n).`,
    codeExample: `# BST Search, Insert, Validate Bounds & Sorted Array to Balanced BST
class BSTNode:
    def __init__(self, val: int, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def insert_bst(root: BSTNode | None, val: int) -> BSTNode:
    if not root:
        return BSTNode(val)
    if val < root.val:
        root.left = insert_bst(root.left, val)
    elif val > root.val:
        root.right = insert_bst(root.right, val)
    return root

def is_valid_bst(root: BSTNode | None, lo=float("-inf"), hi=float("inf")) -> bool:
    if not root:
        return True
    if not (lo < root.val < hi):
        return False
    return is_valid_bst(root.left, lo, root.val) and is_valid_bst(root.right, root.val, hi)

def sorted_array_to_bst(nums: list[int]) -> BSTNode | None:
    def build(l: int, r: int) -> BSTNode | None:
        if l > r:
            return None
        mid = (l + r) // 2
        return BSTNode(nums[mid], build(l, mid - 1), build(mid + 1, r))
    return build(0, len(nums) - 1)`,
    keyConcepts: [
      {
        term: 'Interval Validation `(lo, hi)`',
        definition:
          'Checking only immediate children misses deep ancestor violations (like a 6 inside the right subtree of 5). Narrow `(lo, root.val)` left and `(root.val, hi)` right.',
        example: 'Every ancestor enforces an upper or lower bound on all descendants.',
        codeSnippet: 'if not (lo < node.val < hi): return False',
      },
      {
        term: 'Two-Child Deletion via Inorder Successor',
        definition:
          'Replace the target value with the leftmost node of `root.right` (the smallest key > target), then delete that successor from `root.right`.',
        example: 'The successor has at most one right child, keeping deletion clean.',
        codeSnippet: 'succ = root.right\nwhile succ.left: succ = succ.left\nroot.val = succ.val',
      },
      {
        term: 'Directional BST LCA in O(h)',
        definition:
          'Move left if both `p, q < cur.val`, move right if both `p, q > cur.val`, otherwise `cur` is the split node (LCA).',
        example: 'Iterative O(h) time and O(1) space.',
        codeSnippet: 'if p < cur.val and q < cur.val: cur = cur.left',
      },
    ],
    takeaways: [
      'BST Min is the leftmost node (`while cur.left: cur = cur.left`); Max is the rightmost node.',
      'Reverse Inorder (`right -> root -> left`) yields Kth Largest in O(h + k) without storing the whole tree.',
      'In Sorted Array to BST, midpoint `mid = (l + r) // 2` ensures height differs by at most 1 at every subtree.',
    ],
    workedExamples: [
      {
        title: 'Delete Node in BST (0, 1, or 2 Children)',
        code: `def delete_node(root, key: int):\n    if not root: return None\n    if key < root.val:\n        root.left = delete_node(root.left, key)\n    elif key > root.val:\n        root.right = delete_node(root.right, key)\n    else:\n        if not root.left: return root.right\n        if not root.right: return root.left\n        succ = root.right\n        while succ.left:\n            succ = succ.left\n        root.val = succ.val\n        root.right = delete_node(root.right, succ.val)\n    return root`,
        output: `# Maintains strict BST invariant across all 3 deletion cases`,
        explanation: 'Handles leaf/single-child directly and promotes the inorder successor for 2-child nodes.',
      },
      {
        title: 'Iterative Kth Smallest Element in BST (O(h + k))',
        code: `def kth_smallest(root, k: int) -> int:\n    stack, cur = [], root\n    while cur or stack:\n        while cur:\n            stack.append(cur)\n            cur = cur.left\n        cur = stack.pop()\n        k -= 1\n        if k == 0:\n            return cur.val\n        cur = cur.right\n    return -1`,
        output: `# Returns kth smallest key and stops immediately without scanning remaining nodes`,
        explanation: 'Uses iterative inorder traversal and terminates as soon as `k` hits `0`.',
      },
      {
        title: 'Iterative Lowest Common Ancestor in BST',
        code: `def bst_lca(root, p_val: int, q_val: int):\n    cur = root\n    while cur:\n        if p_val < cur.val and q_val < cur.val:\n            cur = cur.left\n        elif p_val > cur.val and q_val > cur.val:\n            cur = cur.right\n        else:\n            return cur\n    return None`,
        output: `# O(h) time, O(1) space LCA lookup`,
        explanation: 'Steers downward until `p` and `q` split across `cur` or one equals `cur`.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does `node.left.val < node.val < node.right.val` fail to validate a BST?',
        code: `# Tree: root=10, right=15, right.left=6 (6 < 10!)`,
        answer: 'It misses ancestor bounds, allowing 6 in 10’s right subtree',
        explanation: 'Every node in a right subtree must exceed all left-turn ancestors, not just its direct parent.',
      },
      {
        question: 'When deleting a BST node with two children, what are the two valid replacement candidates?',
        code: `# Replace root.val before deleting replacement leaf/1-child node`,
        answer: 'Inorder successor (min of right subtree) or Inorder predecessor (max of left subtree)',
        explanation: 'Both preserve strict sorted order relative to every node in left and right subtrees.',
      },
      {
        question: 'What traversal produces BST elements in descending order for Kth Largest?',
        code: `# Visit order?`,
        answer: 'Reverse Inorder (Right -> Root -> Left)',
        explanation: 'Visiting right subtrees first visits larger values before smaller ones.',
      },
    ],
    flashcards: [
      {
        front: `Find the error in this Python BST validation function:

\`\`\`python
def is_valid(root):
    if not root: return True
    if root.left and root.left.val >= root.val: return False
    if root.right and root.right.val <= root.val: return False
    return is_valid(root.left) and is_valid(root.right)
\`\`\``,
        back: `Only checks immediate children! A tree with \`root=5, right=7, right.left=3\` passes local checks even though \`3 < 5\`. Pass \`(lo, hi)\` interval bounds recursively.`,
      },
      {
        front: `Find the error in this Python BST insertion function:

\`\`\`python
def insert(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        insert(root.left, val)
    else:
        insert(root.right, val)
    return root
\`\`\``,
        back: `Ignored the return value of \`insert(...)\`! When \`root.left\` is \`None\`, the newly created node is discarded instead of assigned via \`root.left = insert(root.left, val)\`.`,
      },
      {
        front: `Find the error in this Python BST 2-child deletion snippet:

\`\`\`python
succ = root.right
while succ.left:
    succ = succ.left
root.val = succ.val
root.left = delete_node(root.left, succ.val)
\`\`\``,
        back: `Deletes \`succ.val\` from \`root.left\` instead of \`root.right\`! Since the inorder successor came from \`root.right\`, it leaves a duplicate key unless you delete from \`root.right\`.`,
      },
      {
        front: `Find the error in this Python BST strict-inequality check:

\`\`\`python
def validate(node, lo=float('-inf'), hi=float('inf')):
    if not node: return True
    if not (lo <= node.val <= hi):
        return False
    return validate(node.left, lo, node.val) and validate(node.right, node.val, hi)
\`\`\``,
        back: `Uses \`<=\` instead of \`<\`! Standard BST validation forbids duplicate equal values along left/right bounds; check \`lo < node.val < hi\`.`,
      },
      {
        front: `Find the error in this Python Sorted Array to Balanced BST builder:

\`\`\`python
def to_bst(nums, l, r):
    if l > r: return None
    mid = (l + r) // 2
    node = TreeNode(nums[mid])
    node.left = to_bst(nums, l, mid)
    node.right = to_bst(nums, mid + 1, r)
    return node
\`\`\``,
        back: `Left subtree uses \`mid\` instead of \`mid - 1\`, causing infinite recursion whenever \`l == r == mid\`! Pass \`to_bst(nums, l, mid - 1)\`.`,
      },
      {
        front: `Find the error in this Python BST LCA function:

\`\`\`python
def lca(root, p, q):
    while root:
        if p.val < root.val and q.val < root.val:
            root = root.right
        elif p.val > root.val and q.val > root.val:
            root = root.left
        else:
            return root
\`\`\``,
        back: `Reversed traversal directions! Smaller values live in \`root.left\` and larger values live in \`root.right\`.`,
      },
      {
        front: `Find the error in this Python BST Kth Smallest recursive helper:

\`\`\`python
def kth_smallest(root, k):
    def inorder(node):
        if not node: return None
        inorder(node.left)
        k -= 1
        if k == 0: return node.val
        inorder(node.right)
\`\`\``,
        back: `Mutating outer integer \`k\` without \`nonlocal k\` raises \`UnboundLocalError\`, and returning from \`inorder(node.left)\` isn't propagated out!`,
      },
      {
        front: `Find the error in this Python Kth Largest BST traversal:

\`\`\`python
def kth_largest(root, k):
    ans = []
    def dfs(n):
        if not n: return
        dfs(n.left); ans.append(n.val); dfs(n.right)
    dfs(root)
    return ans[k - 1]
\`\`\``,
        back: `Normal Inorder produces ascending order, so \`ans[k - 1]\` returns the Kth *Smallest*! Use Reverse Inorder (\`dfs(n.right); ans.append(n.val); dfs(n.left)\`) or \`ans[-k]\`.`,
      },
      {
        front: `Find the error in this Python BST Minimum finder:

\`\`\`python
def bst_min(root):
    while root.left:
        root = root.left
    return root.val
\`\`\``,
        back: `Crashes with \`AttributeError\` if \`root is None\` (empty tree)! Guard \`if not root: return None\` before accessing \`root.left\`.`,
      },
      {
        front: `Find the error in this Python BST Search loop:

\`\`\`python
def search(root, target):
    while root:
        if root.val == target: return True
        root = root.left if target < root.val else root.right
    return True
\`\`\``,
        back: `Falls off the loop and returns \`True\` even when \`target\` is NOT found! Return \`False\` after the loop ends.`,
      },
    ],
    quizDifficulty: 'Intermediate',
    quizQuestions: [
      {
        prompt: 'What is the time complexity of searching for a key in a skewed BST with `n` nodes?',
        codeSnippet: '# Chain: 1 -> 2 -> 3 -> ... -> n (all right children)',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n^2)'],
        correctIndex: 2,
        explanation:
          'A degenerate skewed BST has height `n`, making search degrade from `O(log n)` to `O(n)`.',
      },
      {
        prompt: 'How do you correctly validate a BST in O(n) time without missing ancestor constraints?',
        codeSnippet: 'def valid(node, lo, hi): ...',
        options: [
          'Check only node.left.val < node.val < node.right.val',
          'Pass tightening (lo, hi) bounds downward or assert strictly increasing Inorder values',
          'Sort all node values in O(n log n) after Level Order BFS',
          'Count total leaves in left and right subtrees',
          'Verify Preorder starts with the minimum value',
        ],
        correctIndex: 1,
        explanation:
          'Either tightening `(lo, hi)` bounds top-down or tracking `prev` across an Inorder traversal checks every global constraint in O(n).',
      },
      {
        prompt: 'Which element replaces a deleted BST node that has TWO non-null children?',
        codeSnippet: '# delete_node(root, root.val) when root.left and root.right exist',
        options: [
          'The root of the entire tree',
          'The leftmost child of the left subtree',
          'The leftmost node of the right subtree (inorder successor)',
          'Any leaf chosen randomly',
          'Null / None directly',
        ],
        correctIndex: 2,
        explanation:
          'The inorder successor (minimum of `root.right`) is strictly greater than `root.left` and smaller than all remaining nodes in `root.right`.',
      },
      {
        prompt: 'What root index builds a height-balanced BST from sorted slice `nums[l..r]`?',
        codeSnippet: 'mid = (l + r) // 2',
        options: ['l', 'r', 'mid = (l + r) // 2', 'l + 1', 'r - 1'],
        correctIndex: 2,
        explanation:
          'Choosing the midpoint divides remaining elements evenly between left and right subtrees at every level.',
      },
      {
        prompt: 'If `p = 2` and `q = 8` in a BST with `root.val = 6`, what is their Lowest Common Ancestor?',
        codeSnippet: '# p.val=2 < 6 and q.val=8 > 6',
        options: ['Node 2', 'Node 8', 'Node 6', 'None', 'Depends on subtree depth'],
        correctIndex: 2,
        explanation:
          'Since `p` lies in the left subtree (`2 < 6`) and `q` lies in the right subtree (`8 > 6`), `6` is the split point (LCA).',
      },
    ],
  },

  // ==================== MODULE 14 ====================
  {
    title: 'Min/Max Heaps, Heapify, Heap Sort, Top-K & Two-Heap Streaming Median',
    subject: '14. Heap and Priority Queue',
    curriculumTopic: 'Top K Frequent Elements',
    rawContent:
      'Heap and Priority Queue cover Min Heap, Max Heap, O(n) Heapify, Heap Insertion, Heap Deletion, Heap Sort, Priority Queue patterns, Kth Largest Element, Kth Smallest Element, Top K Frequent Elements, Merge K Sorted Lists, and Find Median from Data Stream.',
    summary: `A Binary Heap is a Complete Binary Tree stored compactly in an array where parent \`i\` relates to children \`2*i + 1\` and \`2*i + 2\`. Python's \`heapq\` module provides an O(log n) \`heappush\`, O(log n) \`heappop\`, O(1) \`heap[0]\` peek, and O(n) in-place \`heapify\`—strictly as a Min Heap.

To simulate a Max Heap in Python, negate numeric keys (push \`-x\`, negate back when popping) or wrap inverted priority tuples carefully with a tiebreaker index so Python never crashes comparing two custom node objects! Bottom-up \`heapq.heapify(arr)\` runs in linear **O(n)** time (not O(n log n)), making one-time batch construction fast.

Mastering four signature patterns solves nearly all heap problems: (1) Size-\`k\` Min Heap for Kth Largest & Top K Frequent Elements in O(n log k); (2) Negated size-\`k\` Max Heap for Kth Smallest; (3) K-way Priority Queue with \`(val, tiebreaker, node)\` for Merge K Sorted Lists; and (4) Balanced Max+Min Two-Heap design for O(log n) streaming Median tracking.`,
    codeExample: `# Python heapq: Kth Largest (O(n log k)), Top K Frequent & Two-Heap Median
import heapq
from collections import Counter

def kth_largest(nums: list[int], k: int) -> int:
    min_heap: list[int] = []
    for x in nums:
        heapq.heappush(min_heap, x)
        if len(min_heap) > k:
            heapq.heappop(min_heap)
    return min_heap[0]

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    return [num for num, _ in heapq.nlargest(k, counts.items(), key=lambda kv: kv[1])]

class MedianFinder:
    def __init__(self):
        self.lo: list[int] = []   # Max-heap via negated ints
        self.hi: list[int] = []   # Min-heap
    def add_num(self, num: int) -> None:
        heapq.heappush(self.lo, -num)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def find_median(self) -> float:
        return float(-self.lo[0]) if len(self.lo) > len(self.hi) else (-self.lo[0] + self.hi[0]) / 2.0

print("3rd largest:", kth_largest([3, 2, 1, 5, 6, 4], 3))
print("Top 2 freq:", top_k_frequent([1, 1, 1, 2, 2, 3], 2))`,
    keyConcepts: [
      {
        term: 'Size-k Min Heap vs Max Heap Choice',
        definition:
          'To find the Kth LARGEST in O(n log k), keep a size-k MIN heap so the smallest of the top k sits on top (`heap[0]`) ready for eviction.',
        example: 'Opposite heap polarity keeps threshold eviction O(log k).',
        codeSnippet: 'if len(h) > k: heapq.heappop(h)',
      },
      {
        term: 'O(n) Bottom-Up `heapq.heapify`',
        definition:
          'Sifting non-leaf nodes downward from `n // 2 - 1` down to `0` sums geometric work to O(n), strictly faster than `n` insertions (`O(n log n)`).',
        example: 'Mutates the list in-place and returns `None`!',
        codeSnippet: 'heapq.heapify(nums)  # returns None; nums[0] is now minimum',
      },
      {
        term: 'Tiebreaker Tuple `(val, idx, obj)`',
        definition:
          'When pushing custom objects (`ListNode`, `TreeNode`) into `heapq`, ties on `val` force tuple comparison on `obj`, raising `TypeError` unless an integer `idx` breaks ties first.',
        example: 'Essential in Merge K Sorted Lists and Dijkstra with state objects.',
        codeSnippet: 'heapq.heappush(pq, (node.val, idx, node))',
      },
    ],
    takeaways: [
      '`heapq.heapify(arr)` mutates `arr` in place and returns `None`—never write `h = heapq.heapify(arr)`.',
      'Always track a negated `-val` on pop (`val = -heapq.heappop(max_heap)`) to recover original numbers.',
      'Rebalance MedianFinder after every `add_num` so `len(lo) >= len(hi)` and `len(lo) - len(hi) <= 1`.',
    ],
    workedExamples: [
      {
        title: 'Merge K Sorted Lists via Priority Queue',
        code: `import heapq\ndef merge_k_arrays(lists: list[list[int]]) -> list[int]:\n    pq = []\n    for i, arr in enumerate(lists):\n        if arr: heapq.heappush(pq, (arr[0], i, 0))\n    out = []\n    while pq:\n        val, li, idx = heapq.heappop(pq)\n        out.append(val)\n        if idx + 1 < len(lists[li]):\n            heapq.heappush(pq, (lists[li][idx + 1], li, idx + 1))\n    return out\n\nprint(merge_k_arrays([[1, 4, 5], [1, 3, 4], [2, 6]]))`,
        output: `[1, 1, 2, 3, 4, 4, 5, 6]`,
        explanation: 'Tuple `(val, list_idx, elem_idx)` keeps heap size <= K and avoids object comparison errors.',
      },
      {
        title: 'In-Place Max-Heap Sift-Down (Heap Sort Core)',
        code: `def sift_down(arr: list[int], n: int, i: int) -> None:\n    while True:\n        best, l, r = i, 2 * i + 1, 2 * i + 2\n        if l < n and arr[l] > arr[best]: best = l\n        if r < n and arr[r] > arr[best]: best = r\n        if best == i: break\n        arr[i], arr[best] = arr[best], arr[i]\n        i = best\n\narr = [4, 10, 3, 5, 1]\nfor i in range(len(arr) // 2 - 1, -1, -1): sift_down(arr, len(arr), i)\nfor end in range(len(arr) - 1, 0, -1):\n    arr[0], arr[end] = arr[end], arr[0]\n    sift_down(arr, end, 0)\nprint(arr)`,
        output: `[1, 3, 4, 5, 10]`,
        explanation: 'Builds max heap in O(n), swaps max to end, and shrinks heap boundary `end` in O(1) space.',
      },
      {
        title: 'MedianFinder Streaming Usage',
        code: `import heapq\nlo, hi = [], []\nfor x in [5, 15, 1, 3]:\n    heapq.heappush(lo, -x)\n    heapq.heappush(hi, -heapq.heappop(lo))\n    if len(hi) > len(lo): heapq.heappush(lo, -heapq.heappop(hi))\n    med = -lo[0] if len(lo) > len(hi) else (-lo[0] + hi[0]) / 2\n    print("added", x, "-> median:", med)`,
        output: `added 5 -> median: 5\nadded 15 -> median: 10.0\nadded 1 -> median: 5\nadded 3 -> median: 4.0`,
        explanation: 'Two balanced heaps maintain O(log n) insertion and O(1) median lookup.',
      },
    ],
    exampleQuestions: [
      {
        question: 'What does `h = heapq.heapify([5, 2, 8])` assign to `h`?',
        code: `h = heapq.heapify([5, 2, 8])`,
        answer: 'None (heapify sorts in-place and returns None)',
        explanation: 'Call `heapq.heapify(arr)` as a statement and read `arr[0]` afterward.',
      },
      {
        question: 'Why does pushing `(node.val, node)` in Merge K Sorted Lists throw TypeError on equal node values?',
        code: `heapq.heappush(pq, (node.val, node))`,
        answer: 'When two node.val keys tie, Python compares ListNode < ListNode, which is unsupported',
        explanation: 'Insert a unique counter `(node.val, uid, node)` between value and object.',
      },
      {
        question: 'What is the parent index of node `i` (0-indexed) in a binary heap array?',
        code: `# Children at 2*i + 1 and 2*i + 2`,
        answer: '(i - 1) // 2',
        explanation: 'Integer division reverses both `2*p + 1` and `2*p + 2` back to `p`.',
      },
    ],
    flashcards: [
      {
        front: `Find the error in this Python heap initialization:

\`\`\`python
import heapq
h = heapq.heapify([9, 3, 7, 1])
print(heapq.heappop(h))
\`\`\``,
        back: `\`heapq.heapify()\` mutates the list in-place and returns \`None\`, causing \`TypeError: heap argument must be a list\`. Keep the list reference: \`nums = [9, 3, 7, 1]; heapq.heapify(nums)\`.`,
      },
      {
        front: `Find the error in this Python Kth Largest Heap function:

\`\`\`python
import heapq
def kth_largest(nums, k):
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) >= k:
            heapq.heappop(h)
    return h[0]
\`\`\``,
        back: `Evicts when \`len(h) >= k\`, leaving at most \`k - 1\` items in \`h\` (and raising \`IndexError\` when \`k == 1\`). Evict only when \`len(h) > k\`.`,
      },
      {
        front: `Find the error in this Python Max Heap pop helper:

\`\`\`python
import heapq
max_h = []
for x in [4, 1, 9]:
    heapq.heappush(max_h, -x)
print("Max:", heapq.heappop(max_h))
\`\`\``,
        back: `Forgot to negate the popped value! Prints \`-9\` instead of \`9\`. Always use \`-heapq.heappop(max_h)\`.`,
      },
      {
        front: `Find the error in this Python Merge K Sorted Lists heap push:

\`\`\`python
import heapq
pq = []
for head in lists:
    if head:
        heapq.heappush(pq, (head.val, head))
\`\`\``,
        back: `If two lists start with the same \`val\`, Python tries \`head1 < head2\` on custom \`ListNode\` objects and crashes with \`TypeError: '<' not supported between instances of 'ListNode'\`. Include an index tiebreaker: \`(head.val, idx, head)\`.`,
      },
      {
        front: `Find the error in this Python Heap parent index calculation (0-indexed):

\`\`\`python
parent = i // 2
\`\`\``,
        back: `In 0-indexed arrays, child indices \`1\` and \`2\` both belong to parent \`0\`, but \`2 // 2 == 1\`! Use \`(i - 1) // 2\`.`,
      },
      {
        front: `Find the error in this Python Heap Sort loop:

\`\`\`python
# arr is already max-heapified
for end in range(len(arr) - 1, 0, -1):
    arr[0], arr[end] = arr[end], arr[0]
    sift_down(arr, len(arr), 0)
\`\`\``,
        back: `Passes \`len(arr)\` instead of \`end\` as heap size! That sifts elements back into the already-sorted suffix and destroys the sorted order.`,
      },
      {
        front: `Find the error in this Python Kth Smallest heap usage:

\`\`\`python
import heapq
def kth_smallest(nums, k):
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) > k: heapq.heappop(h)
    return h[0]
\`\`\``,
        back: `Using a Min Heap evicts the SMALLEST elements and keeps the largest \`k\`, returning the Kth *Largest*! Push negated \`-x\` into a size-k Max Heap and return \`-h[0]\`.`,
      },
      {
        front: `Find the error in this Python MedianFinder invariant check:

\`\`\`python
def add_num(self, num):
    heapq.heappush(self.lo, -num)
    if len(self.lo) > len(self.hi) + 1:
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
\`\`\``,
        back: `Doesn't guarantee ordering (\`-lo[0] <= hi[0]\`)! Pushing a huge number into \`lo\` when \`len(lo) == len(hi)\` leaves the huge value at \`lo[0]\` above \`hi[0]\`. Always pass new values through both heaps or compare tops.`,
      },
      {
        front: `Find the error in this Python Heapify top-down range:

\`\`\`python
# Trying to run bottom-up heapify on indices 0..n-1:
for i in range(len(arr)):
    sift_down(arr, len(arr), i)
\`\`\``,
        back: `Bottom-up heapify must run from \`len(arr) // 2 - 1\` DOWN to \`0\`! Iterating forward \`0 -> n-1\` sifts the root down before subtrees are valid heaps.`,
      },
      {
        front: `Find the error in this Python Top K Frequent dictionary heap:

\`\`\`python
import heapq
from collections import Counter
freq = Counter(nums)
print(heapq.nlargest(k, freq))
\`\`\``,
        back: `Iterating \`freq\` passes dictionary *keys*, so \`heapq.nlargest(k, freq)\` picks the numerically largest keys rather than highest *frequencies*! Pass \`key=freq.get\` or \`freq.items()\`.`,
      },
    ],
    quizDifficulty: 'Intermediate',
    quizQuestions: [
      {
        prompt: 'What is the time complexity of `heapq.heapify(arr)` on a list of `n` integers?',
        codeSnippet: 'import heapq\nheapq.heapify(arr)',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n^2)'],
        correctIndex: 2,
        explanation:
          'Bottom-up heapification performs small sifts on most nodes near the bottom, summing to linear O(n) time.',
      },
      {
        prompt: 'Which heap polarity and size finds the Kth Largest element in O(n log k) time?',
        codeSnippet: '# Stream n numbers, find kth largest',
        options: [
          'Min Heap of size k',
          'Max Heap of size k',
          'Unsorted stack of size k',
          'FIFO queue of size n',
          'Min Heap of size n - k + 1 with O(1) pops',
        ],
        correctIndex: 0,
        explanation:
          'Keeping the `k` largest seen items in a size-`k` Min Heap puts the smallest of them (the Kth largest overall) at `heap[0]`.',
      },
      {
        prompt: 'How do you simulate a Max Heap using Python’s built-in `heapq`?',
        codeSnippet: 'import heapq',
        options: [
          'Pass reverse=True to heappush',
          'Call heapq.max_heapify()',
          'Store negated values (-x) on push and negate again on pop',
          'Use deque instead of list',
          'Set heapq.MODE = "max"',
        ],
        correctIndex: 2,
        explanation:
          '`heapq` only supports min-order comparison, so negating numeric keys (or custom `__lt__` wrappers) yields max-heap ordering.',
      },
      {
        prompt: 'What is the worst-case time complexity and auxiliary space of in-place Heap Sort?',
        codeSnippet: 'def heap_sort(arr): ...',
        options: [
          'O(n log n) time, O(1) extra space',
          'O(n^2) time, O(1) extra space',
          'O(n log n) time, O(n) extra space',
          'O(n) time, O(n) extra space',
          'O(n) time, O(1) extra space',
        ],
        correctIndex: 0,
        explanation:
          'Heap Sort always takes `O(n log n)` even in worst case and sorts strictly in-place using `O(1)` auxiliary space.',
      },
      {
        prompt: 'In `MedianFinder`, how do two heaps deliver O(1) median lookup and O(log n) updates?',
        codeSnippet: '# lo = max-heap of smaller half, hi = min-heap of larger half',
        options: [
          'Both heaps store all n numbers sorted',
          'Max-heap top holds lower middle and Min-heap top holds upper middle within 1 element balance',
          'Every insertion runs Counting Sort',
          'It deletes medians after each query',
          'Heaps store only even numbers',
        ],
        correctIndex: 1,
        explanation:
          'Splitting the lower half in a Max Heap and upper half in a Min Heap keeps the median right at `lo[0]` and/or `hi[0]`.',
      },
    ],
  },

  // ==================== MODULE 15 ====================
  {
    title: 'Prefix Trees, Word Dictionary Wildcards, Word Search II & Autocomplete',
    subject: '15. Trie',
    curriculumTopic: 'Trie Insertion',
    rawContent:
      'Trie (Prefix Tree) covers Introduction to Trie, Trie Insertion, Trie Searching, Prefix Searching (`startsWith`), Delete from Trie (reference counting or pruning dead branches), Word Dictionary with `.` wildcards, Word Search II grid backtracking with Trie pruning, and Auto-complete Systems.',
    summary: `A Trie (Prefix Tree) stores strings character by character along root-to-node edges, sharing common prefixes so insert, exact word search, and prefix queries (\`starts_with\`) run in **O(L)** time where \`L\` is the word length—completely independent of how many thousands of words occupy the dictionary.

Each \`TrieNode\` holds a children map (\`dict[str, TrieNode]\` in Python for clean memory and arbitrary alphabets) plus \`is_end: bool\` (or \`word: str | None\` directly on terminal nodes for fast collection in Word Search II and Autocomplete). Deletion either decrements prefix/word counts or recursively prunes child pointers that have no remaining children and \`is_end == False\`.

Extending a basic Trie unlocks high-value interview architectures: wildcard \`.\` lookup in \`WordDictionary\` (DFS branching across \`node.children.values()\`), board pruning in \`WordSearch II\` (immediately stopping grid DFS when a grid path isn't a valid Trie prefix and removing matched words), and Top-K ranked \`Auto-complete\`.`,
    codeExample: `# Trie (Insert, Search, StartsWith, Delete & Wildcard '.')
class TrieNode:
    def __init__(self):
        self.children: dict[str, TrieNode] = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        cur = self.root
        for ch in word:
            cur = cur.children.setdefault(ch, TrieNode())
        cur.is_end = True

    def search(self, word: str) -> bool:
        cur = self.root
        for ch in word:
            if ch not in cur.children:
                return False
            cur = cur.children[ch]
        return cur.is_end

    def starts_with(self, prefix: str) -> bool:
        cur = self.root
        for ch in prefix:
            if ch not in cur.children:
                return False
            cur = cur.children[ch]
        return True

t = Trie()
t.insert("python")
t.insert("pytest")
print("search('py'):", t.search("py"), "starts('py'):", t.starts_with("py"))`,
    keyConcepts: [
      {
        term: '`search(word)` vs `starts_with(prefix)`',
        definition:
          'Walking all characters of `word` only proves a prefix exists; `search()` MUST check `cur.is_end` whereas `starts_with()` returns `True` immediately.',
        example: 'Inserting `"apple"` makes `starts_with("app")` True and `search("app")` False.',
        codeSnippet: 'return cur.is_end  # vs return True for starts_with',
      },
      {
        term: 'Wildcard `.` Search via DFS',
        definition:
          'When character `word[i] == "."`, branch recursively over every child node in `node.children.values()` from index `i + 1`.',
        example: 'Handles patterns like `"p.th.n"` in `WordDictionary`.',
        codeSnippet: 'if ch == ".": return any(dfs(child, i + 1) for child in node.children.values())',
      },
      {
        term: 'Trie Pruning in Word Search II',
        definition:
          'Building one Trie of all candidate words searches the entire MxN grid in a SINGLE pass, stopping immediately if `(r, c)` has no outgoing Trie edge.',
        example: 'Clearing `node.word = None` after match prevents duplicate findings without a set.',
        codeSnippet: 'if ch not in node.children: return',
      },
    ],
    takeaways: [
      'Use `dict` children (`node.children.setdefault(ch, TrieNode())`) instead of 26-element lists unless memory profiling demands fixed arrays.',
      'In Trie `delete()`, never erase a node unconditionally if it still has children (shared prefix) or marks another word (`is_end`).',
      'Pass `cur.word` directly on terminal Trie nodes so Word Search II appends matched words in O(1).',
    ],
    workedExamples: [
      {
        title: 'WordDictionary Supporting Wildcard `.` Matching',
        code: `class WordDictionary:\n    def __init__(self):\n        self.root = {}\n    def add_word(self, word: str) -> None:\n        node = self.root\n        for ch in word: node = node.setdefault(ch, {})\n        node["$"] = True\n    def search(self, word: str) -> bool:\n        def dfs(node: dict, i: int) -> bool:\n            if i == len(word): return "$" in node\n            ch = word[i]\n            if ch == ".":\n                return any(dfs(nxt, i + 1) for k, nxt in node.items() if k != "$")\n            return ch in node and dfs(node[ch], i + 1)\n        return dfs(self.root, 0)\n\nwd = WordDictionary(); wd.add_word("bad"); wd.add_word("dad")\nprint(wd.search("b.."), wd.search("b.t"))`,
        output: `True False`,
        explanation: 'Uses `dict` sentinel `"$"` for end-of-word and skips `"$"` during `.` wildcard branching.',
      },
      {
        title: 'Safe Trie Deletion Pruning Unused Suffix Nodes',
        code: `def delete_word(node, word: str, i: int = 0) -> bool:\n    if i == len(word):\n        if not node.is_end: return False\n        node.is_end = False\n        return len(node.children) == 0\n    ch = word[i]\n    if ch not in node.children: return False\n    should_prune = delete_word(node.children[ch], word, i + 1)\n    if should_prune:\n        del node.children[ch]\n        return not node.is_end and len(node.children) == 0\n    return False`,
        output: `# Removes "py" without breaking "python", or cleans "python" back to "py"`,
        explanation: 'Deletes child edge only when child has no remaining children and is not itself an end word.',
      },
      {
        title: 'Trie Autocomplete Collecting Top Matches for Prefix',
        code: `def autocomplete(root, prefix: str, limit: int = 5) -> list[str]:\n    cur = root\n    for ch in prefix:\n        if ch not in cur.children: return []\n        cur = cur.children[ch]\n    res = []\n    def dfs(node, path):\n        if len(res) == limit: return\n        if node.is_end: res.append("".join(path))\n        for ch in sorted(node.children):\n            path.append(ch); dfs(node.children[ch], path); path.pop()\n    dfs(cur, list(prefix))\n    return res`,
        output: `# Returns lexicographically sorted suggestions sharing prefix`,
        explanation: 'Navigates to the prefix subtrie in O(len(prefix)), then DFS collects sorted completions.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does `search("app")` return False after only `insert("apple")`?',
        code: `t.insert("apple"); print(t.search("app"), t.starts_with("app"))`,
        answer: 'Node at "p" has is_end == False, even though the prefix path exists',
        explanation: '`search` verifies an explicit terminal word marker, whereas `starts_with` only checks path existence.',
      },
      {
        question: 'What goes wrong if `Trie.delete("car")` sets `root.children["c"].children.clear()` when `"cart"` also exists?',
        code: `# Deleting "car" naively removes children below 'r'`,
        answer: 'Deleting "car" accidentally erases "cart" too',
        explanation: 'Only toggle `is_end = False` on `"r"` because `"r"` still has child `"t"`.',
      },
      {
        question: 'How fast is inserting a word of length `L` into a Trie compared to binary-searching `N` sorted strings?',
        code: `# Alphabet size bounded`,
        answer: 'O(L) regardless of how many words N are stored in the Trie',
        explanation: 'Trie traversal steps strictly along the characters of the word, avoiding `O(L log N)` comparisons.',
      },
    ],
    flashcards: [
      {
        front: `Find the error in this Python Trie \`search\` method:

\`\`\`python
def search(self, word):
    cur = self.root
    for ch in word:
        if ch not in cur.children:
            return False
        cur = cur.children[ch]
    return True
\`\`\``,
        back: `Implements \`starts_with\`, NOT \`search\`! Returning \`True\` ignores \`cur.is_end\`, falsely matching prefixes of longer inserted words.`,
      },
      {
        front: `Find the error in this Python Trie \`insert\` loop:

\`\`\`python
def insert(self, word):
    cur = self.root
    for ch in word:
        if ch not in cur.children:
            cur.children[ch] = TrieNode()
    cur.is_end = True
\`\`\``,
        back: `Forgot \`cur = cur.children[ch]\` inside the loop! All characters attach directly to \`self.root\`, flattening the Trie to depth 1.`,
      },
      {
        front: `Find the error in this Python WordDictionary \`.\` wildcard DFS:

\`\`\`python
if ch == ".":
    for child in node.children.values():
        return dfs(child, i + 1)
\`\`\``,
        back: `\`return dfs(...)\` exits after checking ONLY the FIRST child! If the first branch fails while the second succeeds, it falsely returns \`False\`. Use \`any(dfs(child, i + 1) for child in node.children.values())\`.`,
      },
      {
        front: `Find the error in this Python Dict-Sentinel Trie \`WordDictionary\`:

\`\`\`python
# node uses {"$": True} to mark word end
if ch == ".":
    return any(dfs(nxt, i + 1) for nxt in node.values())
\`\`\``,
        back: `\`node.values()\` includes the boolean \`True\` under sentinel \`"$"\`, causing \`TypeError\` or \`AttributeError\` on \`nxt\`. Filter out \`"$"\` (\`for k, nxt in node.items() if k != "$"\`).`,
      },
      {
        front: `Find the error in this Python Trie \`delete\` method:

\`\`\`python
def delete(self, word):
    cur = self.root
    for ch in word:
        if ch not in cur.children: return
        cur = cur.children[ch]
    del cur
\`\`\``,
        back: `\`del cur\` only deletes the local variable name \`cur\`; \`is_end\` remains \`True\` inside the Trie! Must set \`cur.is_end = False\` (and optionally prune empty leaf edges).`,
      },
      {
        front: `Find the error in this Python Trie prefix pruning during \`delete\`:

\`\`\`python
# Inside recursive delete on child node:
del parent.children[ch]  # unconditional after child returns
\`\`\``,
        back: `Deleting unconditionally erases shared prefixes! Delete \`parent.children[ch]\` only if \`child.is_end == False\` AND \`len(child.children) == 0\`.`,
      },
      {
        front: `Find the error in this Python Word Search II grid + Trie DFS:

\`\`\`python
if node.word:
    res.append(node.word)
    return
\`\`\``,
        back: `Early \`return\` stops searching longer words sharing that prefix (e.g., finding \`"oath"\` prevents finding \`"oatmeal"\`!). Append \`node.word\`, set \`node.word = None\`, and continue DFS!`,
      },
      {
        front: `Find the error in this Python Autocomplete DFS:

\`\`\`python
def dfs(node, path):
    if node.is_end: res.append(path)
    for ch, nxt in node.children.items():
        path += ch
        dfs(nxt, path)
\`\`\``,
        back: `If \`path\` is a \`list\`, mutating without \`path.pop()\` corrupts sibling words; even with \`str\`, \`path += ch\` stays modified across loop iterations! Create \`path + ch\` cleanly or append/pop on a list with \`"".join(path)\`.`,
      },
      {
        front: `Find the error in this Python Array-based Trie character indexing:

\`\`\`python
idx = ord(ch) - ord('a')
# Called when word contains uppercase or hyphen '-'
\`\`\``,
        back: `Uppercase letters or symbols produce negative or out-of-range indices (` + "`ord('-') - 97 == -52`" + `), writing from the end or crashing with \`IndexError\`. Validate charset or use a \`dict\`.`,
      },
      {
        front: `Find the error in this Python Trie insertion reusing a shared default dict:

\`\`\`python
class TrieNode:
    children = {}
    is_end = False
\`\`\``,
        back: `Class-level mutable dictionary! Every \`TrieNode()\` instance shares the SAME \`children\` dict across the entire tree. Always initialize \`self.children = {}\` inside \`__init__\`.`,
      },
    ],
    quizDifficulty: 'Intermediate',
    quizQuestions: [
      {
        prompt: 'What is the time complexity of `starts_with(prefix)` on a Trie for a prefix of length `P` when `N` words are stored?',
        codeSnippet: 'def starts_with(self, prefix: str) -> bool: ...',
        options: ['O(1)', 'O(P)', 'O(N)', 'O(P log N)', 'O(N * P)'],
        correctIndex: 1,
        explanation:
          'Prefix lookup takes at most `P` hash/array child transitions—completely independent of `N`.',
      },
      {
        prompt: 'If you insert `"cat"` and `"catalog"` into a Trie, which node(s) have `is_end == True`?',
        codeSnippet: 'trie.insert("cat"); trie.insert("catalog")',
        options: [
          'Only root',
          'Only node g (end of "catalog")',
          'Nodes t (end of "cat") and g (end of "catalog")',
          'Every character node c, a, t, a, l, o, g',
          'None until search() runs',
        ],
        correctIndex: 2,
        explanation:
          'Both terminal nodes mark complete words so `"cat"`, `"catalog"`, and prefix `"cata"` are accurately distinguished.',
      },
      {
        prompt: 'In `WordDictionary.search("a.c")`, how should the `.` character be handled?',
        codeSnippet: 'if ch == ".": ...',
        options: [
          'Look up literal key "." in children',
          'Skip index i without changing node',
          'Branch recursively across all child nodes in node.children.values()',
          'Restart from self.root',
          'Raise ValueError for invalid ASCII',
        ],
        correctIndex: 2,
        explanation:
          '`.` matches any single character, so DFS explores every valid edge out of the current Trie node.',
      },
      {
        prompt: 'Why should `Word Search II` NOT `return` immediately upon finding `node.word`?',
        codeSnippet: 'if node.word:\n    res.append(node.word)\n    node.word = None',
        options: [
          'Because strings are immutable',
          'Because a shorter word can be a prefix of another longer word further down the path',
          'Because BFS is always required instead of DFS',
          'Because it causes MemoryError',
          'To skip boundary checks on the grid',
        ],
        correctIndex: 1,
        explanation:
          'Continuing past `"app"` lets the same grid DFS immediately discover `"apple"` along the next character edge.',
      },
      {
        prompt: 'What happens if `children = {}` is defined as a class attribute on `TrieNode` instead of in `__init__`?',
        codeSnippet: 'class TrieNode:\n    children = {}',
        options: [
          'Faster O(1) garbage collection',
          'All TrieNode instances share the exact same dictionary, corrupting the tree',
          'Python converts it automatically to a tuple',
          'Prevents inserting duplicates cleanly',
          'No effect at all',
        ],
        correctIndex: 1,
        explanation:
          'Mutable class attributes are shared across every instance; defining `self.children = {}` inside `__init__` gives each node its own dictionary.',
      },
    ],
  },
];
