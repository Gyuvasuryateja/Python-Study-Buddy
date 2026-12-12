import type { ModuleSeedSpec } from './dsaSeedTypes.ts';

export const DSA_SEED_MODULES_16_19: ModuleSeedSpec[] = [
  // ==================== MODULE 16 ====================
  {
    title: 'Graph Representations, BFS/DFS, Topological Sort, Shortest Paths & MST',
    subject: '16. Graphs',
    curriculumTopic: "Dijkstra's Algorithm",
    rawContent:
      'Graphs cover terminology (directed, undirected, weighted, unweighted), Adjacency Matrix vs Adjacency List representations, BFS and DFS, Connected Components, Cycle Detection, Bipartite Graph, Topological Sorting (Kahn’s & DFS), Shortest Paths (Dijkstra, Bellman-Ford, Floyd-Warshall), Disjoint Set Union (DSU), Kruskal’s & Prim’s MST, Strongly Connected Components (Kosaraju/Tarjan), and Bridges & Articulation Points.',
    summary: `Graphs generalize trees into arbitrary networks \`G = (V, E)\`. Choosing **Adjacency Lists** (\`O(V + E)\` space) beats Adjacency Matrices (\`O(V^2)\`) for sparse real-world graphs. **BFS** explores unweighted distances level-by-level via \`deque\` and tests 2-colorable **Bipartite** graphs, while **DFS** drives Connected Components, undirected/directed Cycle Detection (using \`state = 0/1/2\`), Topological Sort, Tarjan's Bridges (\`low[v] > disc[u]\`), and Kosaraju's Strongly Connected Components.

Weighted Shortest Paths pick tools by edge weights: **Dijkstra's Algorithm** (\`O((V + E) log V)\` with \`heapq\` lazy distance checks) solves non-negative weights; **Bellman-Ford** (\`O(V * E)\`) handles negative edges and detects negative cycles on iteration \`V\`; and **Floyd-Warshall** (\`O(V^3)\`) computes all-pairs shortest paths with intermediate vertex \`k\` in the outermost loop.

For **Minimum Spanning Trees (MST)** and dynamic connectivity, **Disjoint Set Union (DSU)** with path compression and union-by-rank runs in near-O(1) amortized \`alpha(V)\`, powering **Kruskal's** sorted-edge MST, while **Prim's** grows an MST greedily from a start node via priority queue.`,
    codeExample: `# Adjacency List, Kahn's Topological Sort, Dijkstra & DSU
import heapq
from collections import deque

def topo_sort(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []

def dijkstra(n: int, adj: list[list[tuple[int, int]]], src: int) -> list[int]:
    dist = [10**18] * n
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist

print("Topo:", topo_sort(4, [(0, 1), (0, 2), (1, 3), (2, 3)]))`,
    keyConcepts: [
      {
        term: 'Lazy Stale-Entry Skip in Dijkstra',
        definition:
          'Since Python `heapq` lacks O(log V) decrease-key, push updated `(new_d, v)` entries and discard stale pops using `if d > dist[u]: continue`.',
        example: 'Prevents relaxing neighbors with outdated longer distances.',
        codeSnippet: 'd, u = heapq.heappop(pq)\nif d > dist[u]: continue',
      },
      {
        term: 'Kahn’s Cycle Check `len(order) == n`',
        definition:
          'Nodes trapped inside a directed cycle never reach `indegree == 0`, so fewer than `n` vertices emerge when a cycle exists.',
        example: 'Returns `[]` cleanly when prerequisites have a circular dependency.',
        codeSnippet: 'return order if len(order) == n else []',
      },
      {
        term: 'Floyd-Warshall Outer Loop `k`',
        definition:
          'Intermediate pivot `k` MUST be the outermost of the triple `k -> i -> j` loop so paths using `{0..k-1}` are finalized before `{0..k}`.',
        example: 'Putting `k` innermost misses multi-hop updates.',
        codeSnippet: 'for k in range(n):\n  for i in range(n):\n    for j in range(n): ...',
      },
    ],
    takeaways: [
      'Mark BFS nodes `visited.add(nxt)` right when ENQUEUEING (not on pop) to prevent exponential queue duplicates.',
      'Use Dijkstra only for non-negative edge weights; switch to Bellman-Ford if any edge weight is negative.',
      'In undirected cycle detection via DFS, ignore the immediate `parent` edge (`if nei == parent: continue`).',
    ],
    workedExamples: [
      {
        title: 'Disjoint Set Union (DSU) & Kruskal’s MST',
        code: `class DSU:\n    def __init__(self, n: int):\n        self.p = list(range(n))\n        self.r = [0] * n\n    def find(self, x: int) -> int:\n        while self.p[x] != x:\n            self.p[x] = self.p[self.p[x]]\n            x = self.p[x]\n        return x\n    def union(self, a: int, b: int) -> bool:\n        ra, rb = self.find(a), self.find(b)\n        if ra == rb: return False\n        if self.r[ra] < self.r[rb]: ra, rb = rb, ra\n        self.p[rb] = ra\n        if self.r[ra] == self.r[rb]: self.r[ra] += 1\n        return True\n\ndef kruskal(n: int, edges: list[tuple[int, int, int]]) -> int:\n    dsu, total = DSU(n), 0\n    for w, u, v in sorted(edges):\n        if dsu.union(u, v): total += w\n    return total\n\nprint("MST:", kruskal(4, [(1,0,1), (4,0,2), (2,1,2), (3,2,3)]))`,
        output: `MST: 6`,
        explanation: 'Path halving + union by rank keeps DSU near O(1) while sorting edges selects edges `(0,1)=1, (1,2)=2, (2,3)=3`.',
      },
      {
        title: 'Bellman-Ford Shortest Paths with Negative Cycle Detection',
        code: `def bellman_ford(n: int, edges: list[tuple[int, int, int]], src: int):\n    dist = [10**18] * n\n    dist[src] = 0\n    for _ in range(n - 1):\n        changed = False\n        for u, v, w in edges:\n            if dist[u] < 10**18 and dist[u] + w < dist[v]:\n                dist[v] = dist[u] + w\n                changed = True\n        if not changed: break\n    has_neg_cycle = any(dist[u] < 10**18 and dist[u] + w < dist[v] for u, v, w in edges)\n    return dist, has_neg_cycle\n\nprint(bellman_ford(3, [(0, 1, 5), (1, 2, -2), (0, 2, 4)], 0))`,
        output: `([0, 5, 3], False)`,
        explanation: 'Relaxes all edges V-1 times and checks one V-th pass to catch negative-weight cycles.',
      },
      {
        title: 'Bipartite Graph Check Using 2-Color BFS',
        code: `from collections import deque\ndef is_bipartite(adj: list[list[int]]) -> bool:\n    color = [-1] * len(adj)\n    for start in range(len(adj)):\n        if color[start] != -1: continue\n        color[start] = 0\n        q = deque([start])\n        while q:\n            u = q.popleft()\n            for v in adj[u]:\n                if color[v] == -1:\n                    color[v] = 1 ^ color[u]\n                    q.append(v)\n                elif color[v] == color[u]:\n                    return False\n    return True\n\nprint("Triangle bipartite?", is_bipartite([[1,2],[0,2],[0,1]]))`,
        output: `Triangle bipartite? False`,
        explanation: 'Handles disconnected components cleanly and rejects odd-length cycles immediately.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does Dijkstra’s Algorithm fail when graphs contain negative-weight edges?',
        code: `# Suppose edge 0->1 is 5, 0->2 is 6, and 2->1 is -10`,
        answer: 'Once Dijkstra pops node 1 at distance 5, it assumes 5 is final and misses 6 + (-10) = -4',
        explanation: 'Greedy finalization relies on path distances being monotonically non-decreasing.',
      },
      {
        question: 'In Tarjan’s Bridge-finding DFS, when is undirected tree edge `(u, v)` a bridge?',
        code: `# disc[u] = discovery time, low[v] = lowest reachable ancestor time`,
        answer: 'When low[v] > disc[u] (strictly greater)',
        explanation: 'Strictly `low[v] > disc[u]` proves `v`’s subtree has no back edge reaching `u` or any ancestor of `u`.',
      },
      {
        question: 'Why do undirected graphs use 2-state DFS (`visited` + `parent`) while directed graphs need 3-state (`unvisited / visiting / visited`) for cycles?',
        code: `# Directed cross edge vs back edge`,
        answer: 'Reaching an already-finished vertex in a directed graph is a harmless cross/forward edge, NOT a cycle',
        explanation: 'Only hitting a `visiting` ancestor on the active recursion stack proves a directed cycle.',
      },
    ],
    flashcards: [
      {
        front: `Find the error in this Python BFS visited timing:

\`\`\`python
q = deque([start])
visited = set()
while q:
    u = q.popleft()
    visited.add(u)
    for v in adj[u]:
        if v not in visited:
            q.append(v)
\`\`\``,
        back: `Marking \`visited.add(u)\` on pop instead of push allows the same vertex to be enqueued multiple times by neighbors on the same layer, blowing up queue memory and time! Call \`visited.add(v)\` right when pushing \`q.append(v)\`.`,
      },
      {
        front: `Find the error in this Python Directed Graph Cycle DFS:

\`\`\`python
def has_cycle(u, visited):
    visited.add(u)
    for v in adj[u]:
        if v in visited or has_cycle(v, visited):
            return True
    return False
\`\`\``,
        back: `Uses only 1 \`visited\` set! A diamond DAG \`A -> B -> D\` and \`A -> C -> D\` sees \`D in visited\` from \`C\` and falsely reports a cycle. Track active stack \`visiting\` separately from \`done\`.`,
      },
      {
        front: `Find the error in this Python Floyd-Warshall loop order:

\`\`\`python
for i in range(n):
    for j in range(n):
        for k in range(n):
            dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
\`\`\``,
        back: `Intermediate pivot \`k\` MUST be the outermost loop! Putting \`k\` innermost fails to reuse newly shortened intermediate paths across pairs.`,
      },
      {
        front: `Find the error in this Python Dijkstra loop missing stale-check:

\`\`\`python
while pq:
    d, u = heapq.heappop(pq)
    for v, w in adj[u]:
        if d + w < dist[v]:
            dist[v] = d + w
            heapq.heappush(pq, (dist[v], v))
\`\`\``,
        back: `Missing \`if d > dist[u]: continue\`! Old stale heap entries re-scan all outgoing edges of \`u\`, degrading sparse-graph complexity to O(V*E log V).`,
      },
      {
        front: `Find the error in this Python Undirected Graph Cycle DFS:

\`\`\`python
def dfs(u):
    visited.add(u)
    for v in adj[u]:
        if v in visited:
            return True
        if dfs(v): return True
    return False
\`\`\``,
        back: `Immediately sees the undirected back-edge to \`parent\` (\`v == parent\`) and reports a false cycle on EVERY undirected edge! Pass \`parent\` and skip \`if v == parent: continue\`.`,
      },
      {
        front: `Find the error in this Python Bellman-Ford loop count:

\`\`\`python
for _ in range(n):
    for u, v, w in edges:
        if dist[u] + w < dist[v]:
            dist[v] = dist[u] + w
\`\`\``,
        back: `Two issues: runs \`n\` iterations instead of \`n - 1\` (ignoring that the \`n\`-th improvement signals a negative cycle), and lacks \`dist[u] != inf\` check (allowing \`inf - negative_weight\` false updates if \`inf\` isn't \`float('inf')\`).`,
      },
      {
        front: `Find the error in this Python DSU \`union\` call:

\`\`\`python
def union(a, b):
    parent[a] = parent[b]
\`\`\``,
        back: `Connects \`a\` and \`b\` directly instead of their ROOT representatives (\`find(a)\` and \`find(b)\`), splitting trees and breaking component connectivity!`,
      },
      {
        front: `Find the error in this Python Bipartite check on disconnected graphs:

\`\`\`python
# Runs BFS only once starting from node 0
q = deque([0]); color[0] = 0
while q: ...
return True
\`\`\``,
        back: `If an odd cycle exists in component \`{3, 4, 5}\` disconnected from node \`0\`, starting BFS only at \`0\` misses it completely! Loop over \`for start in range(n): if color[start] == -1: ...\`.`,
      },
      {
        front: `Find the error in this Python Kahn's Topological Sort:

\`\`\`python
# Returns \`order\` directly without length check on a cyclic graph
return order
\`\`\``,
        back: `On a cyclic graph, Kahn's stops early with \`len(order) < n\` and silently returns a partial list instead of reporting that topological sorting is impossible!`,
      },
      {
        front: `Find the error in this Python Kruskal's MST sort:

\`\`\`python
for u, v, w in sorted(edges):
    if dsu.union(u, v): total += w
\`\`\``,
        back: `Tuple \`(u, v, w)\` sorts by vertex ID \`u\` first instead of edge weight \`w\`! Use \`sorted(edges, key=lambda e: e[2])\` or store \`(w, u, v)\`.`,
      },
    ],
    quizDifficulty: 'Exam Ready',
    quizQuestions: [
      {
        prompt: 'What is the time complexity of Dijkstra’s Algorithm using an Adjacency List and binary heap (`heapq`)?',
        codeSnippet: '# V vertices, E edges with non-negative weights',
        options: ['O(V + E)', 'O(V^2)', 'O((V + E) log V)', 'O(V * E)', 'O(V^3)'],
        correctIndex: 2,
        explanation:
          'Each edge pushes at most one distance improvement (`O(E log V)`) and each vertex processes `O(V log V)`, giving `O((V + E) log V)`.',
      },
      {
        prompt: 'Which shortest-path algorithm detects negative-weight cycles by checking whether a V-th edge relaxation still improves distances?',
        codeSnippet: '# Perform V-1 relaxation passes, then test 1 more pass',
        options: ["Dijkstra's", 'Bellman-Ford', "Prim's", "Kruskal's", "Kahn's"],
        correctIndex: 1,
        explanation:
          'Since any simple shortest path has at most `V - 1` edges, an improvement on pass `V` proves a negative cycle exists.',
      },
      {
        prompt: 'What property determines whether a graph is Bipartite?',
        codeSnippet: '# Color every vertex 0 or 1 such that edges cross colors',
        options: [
          'It contains at least one triangle',
          'It has no odd-length cycles (2-colorable)',
          'Every vertex has even degree',
          'It must be a Directed Acyclic Graph',
          'All edge weights are equal',
        ],
        correctIndex: 1,
        explanation:
          'A graph is bipartite if and only if it contains zero odd-length cycles, easily verified via 2-color BFS/DFS.',
      },
      {
        prompt: 'Which data structure gives Kruskal’s Algorithm near-O(1) cycle checks as it adds sorted edges?',
        codeSnippet: 'for w, u, v in sorted(edges):\n    if dsu.union(u, v): mst += w',
        options: [
          'Monotonic Stack',
          'Trie',
          'Disjoint Set Union (Union-Find)',
          'Adjacency Matrix',
          'Deque',
        ],
        correctIndex: 2,
        explanation:
          'DSU with path compression and union by rank checks whether `u` and `v` already share a component in amortized `O(alpha(V))`.',
      },
      {
        prompt: 'In Tarjan’s algorithm on an undirected graph, when is tree edge `u -> v` classified as a Bridge?',
        codeSnippet: '# disc[u] = entry time of u; low[v] = earliest reachable ancestor from v',
        options: [
          'low[v] == disc[u]',
          'low[v] > disc[u]',
          'low[v] < disc[u]',
          'indegree[v] == 0',
          'dist[u] == dist[v]',
        ],
        correctIndex: 1,
        explanation:
          'If `low[v] > disc[u]`, no node inside `v`’s DFS subtree can reach `u` or any ancestor above `u` without edge `(u, v)`.',
      },
    ],
  },

  // ==================== MODULE 17 ====================
  {
    title: 'Greedy Choice Proofs, Interval Scheduling, Fractional Knapsack, Gas Station & Huffman',
    subject: '17. Greedy Algorithms',
    curriculumTopic: 'Activity Selection',
    rawContent:
      'Greedy Algorithms cover greedy approach and exchange-argument intuition, Activity Selection, Fractional Knapsack, Job Sequencing with Deadlines, Minimum Number of Coins (when greedy holds vs fails), Gas Station circular tour, Jump Game, Assign Cookies, Huffman Coding, and Minimum Platforms.',
    summary: `Greedy algorithms make the locally optimal choice at each step without reconsidering past decisions. Unlike Dynamic Programming, Greedy works ONLY when the problem obeys both Optimal Substructure and the **Greedy Choice Property** (provable via an exchange argument showing swapping any optimal choice for the greedy choice never worsens the answer).

Sorting unlocks most interval and allocation problems: **Activity Selection** sorts by earliest *end time* (\`end\`) to leave maximum room for later intervals; **Fractional Knapsack** sorts by highest \`value / weight\` density; **Minimum Platforms** sorts arrival and departure timelines independently like a sweep-line; and **Assign Cookies** pairs smallest greed factors with smallest sufficient cookies.

Single-pass invariants and heaps cover the remaining classics: **Jump Game** maintains \`max_reach = max(max_reach, i + jump)\`, **Gas Station** resets \`start = i + 1\` whenever \`tank < 0\` (once \`sum(gas) >= sum(cost)\`), and **Huffman Coding** repeatedly merges the two smallest frequencies using \`heapq\`. Meanwhile, arbitrary coin denominations prove greedy isn't universal—DP is mandatory when greedy fails!`,
    codeExample: `# Activity Selection (Sort by End Time), Jump Game & Gas Station
def max_activities(intervals: list[tuple[int, int]]) -> int:
    intervals.sort(key=lambda x: x[1])
    count, last_end = 0, float("-inf")
    for s, e in intervals:
        if s >= last_end:
            count += 1
            last_end = e
    return count

def can_jump(nums: list[int]) -> bool:
    reach = 0
    for i, step in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + step)
    return True

def can_complete_circuit(gas: list[int], cost: list[int]) -> int:
    if sum(gas) < sum(cost):
        return -1
    tank, start = 0, 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            tank = 0
            start = i + 1
    return start

print("Max activities:", max_activities([(1, 4), (2, 3), (3, 5), (0, 6)]))
print("Gas start:", can_complete_circuit([1,2,3,4,5], [3,4,5,1,2]))`,
    keyConcepts: [
      {
        term: 'Sort by Earliest End Time in Activity Selection',
        definition:
          'Sorting intervals by start time or shortest duration can fail on long-early or bridging intervals; sorting by earliest finish `x[1]` is provably optimal.',
        example: 'Picking `(2, 3)` beats `(1, 4)` because finishing at 3 preserves `(3, 5)`.',
        codeSnippet: 'intervals.sort(key=lambda iv: iv[1])',
      },
      {
        term: 'Two-Pointer Sweep for Minimum Platforms',
        definition:
          'Sort `arrivals` and `departures` separately; advance arrival pointer (`platforms += 1`) when `arr[i] <= dep[j]`, else vacate a platform (`platforms -= 1; j += 1`).',
        example: 'Tracks peak concurrent overlap cleanly in O(n log n).',
        codeSnippet: 'if arr[i] <= dep[j]: cur += 1; i += 1\nelse: cur -= 1; j += 1',
      },
      {
        term: 'Greedy Failure Case (Arbitrary Coin Denominations)',
        definition:
          'For coins `[1, 3, 4]` and `amount = 6`, greedy picks `4 + 1 + 1` (3 coins), whereas optimal DP picks `3 + 3` (2 coins).',
        example: 'Always verify greedy choice holds before picking Greedy over DP.',
        codeSnippet: '# Coins [1, 3, 4], target=6 -> Greedy=3, DP=2',
      },
    ],
    takeaways: [
      'Sort by `x[1]` (end time) for maximum non-overlapping activities, vs `x[0]` (start time) for merging intervals.',
      'Use `value / weight` ratio in Fractional Knapsack; 0/1 Knapsack cannot be solved greedily and requires DP.',
      'In Huffman Coding, push `(freq, uid, node)` to `heapq` to avoid comparing tree nodes when frequencies tie.',
    ],
    workedExamples: [
      {
        title: 'Fractional Knapsack Sorted by Value Density',
        code: `def fractional_knapsack(W: int, items: list[tuple[int, int]]) -> float:\n    # items: (value, weight)\n    total = 0.0\n    for val, wt in sorted(items, key=lambda x: x[0] / x[1], reverse=True):\n        if W == 0: break\n        take = min(wt, W)\n        total += val * (take / wt)\n        W -= take\n    return total\n\nprint(fractional_knapsack(50, [(60, 10), (100, 20), (120, 30)]))`,
        output: `240.0`,
        explanation: 'Takes full `(60, 10)` and `(100, 20)` plus `20/30` of `(120, 30)` for `240.0`.',
      },
      {
        title: 'Minimum Platforms Needed via Sweep-Line Two Pointers',
        code: `def min_platforms(arr: list[int], dep: list[int]) -> int:\n    arr, dep = sorted(arr), sorted(dep)\n    i = j = cur = best = 0\n    while i < len(arr) and j < len(dep):\n        if arr[i] <= dep[j]:\n            cur += 1; best = max(best, cur); i += 1\n        else:\n            cur -= 1; j += 1\n    return best\n\nprint(min_platforms([900, 940, 950, 1100], [910, 1200, 1120, 1130]))`,
        output: `3`,
        explanation: 'Peak simultaneous trains occurs at 11:00 with trains 940, 950, and 1100 present.',
      },
      {
        title: 'Huffman Coding Total Weighted Cost Using Min Heap',
        code: `import heapq\ndef huffman_cost(freqs: list[int]) -> int:\n    if len(freqs) <= 1: return 0\n    pq = freqs[:]\n    heapq.heapify(pq)\n    cost = 0\n    while len(pq) > 1:\n        merged = heapq.heappop(pq) + heapq.heappop(pq)\n        cost += merged\n        heapq.heappush(pq, merged)\n    return cost\n\nprint("Huffman bits:", huffman_cost([5, 9, 12, 13, 16, 45]))`,
        output: `Huffman bits: 224`,
        explanation: 'Repeatedly merging the two lowest weights minimizes total prefix-code bits in O(n log n).',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does Activity Selection fail if you sort by interval START time instead of END time?',
        code: `# Intervals: [(0, 10), (1, 2), (3, 4)]`,
        answer: 'Sorting by start picks (0, 10) and blocks both (1, 2) and (3, 4)',
        explanation: 'Earliest finish maximizes remaining timeline capacity for subsequent non-overlapping intervals.',
      },
      {
        question: 'Can Fractional Knapsack’s greedy value/weight ordering solve 0/1 Knapsack?',
        code: `# Capacity=50; items=(60,10), (100,20), (120,30) vs custom items`,
        answer: 'No — discrete whole-item limits break greedy density; 0/1 Knapsack needs DP',
        explanation: 'Without fractional splitting, unused capacity gaps can make picking two heavier items beat one dense item.',
      },
      {
        question: 'In Minimum Platforms, what happens if an arrival equals a departure (`arr[i] == dep[j]`)?',
        code: `if arr[i] <= dep[j]: cur += 1`,
        answer: 'Counting arrival first (`<=`) prevents two trains sharing one track at the exact same minute',
        explanation: 'Simultaneous arrival and departure still requires two separate physical platforms.',
      },
    ],
    flashcards: [
      {
        front: `Find the error in this Python Activity Selection code:

\`\`\`python
def select(intervals):
    intervals.sort(key=lambda x: x[0])
    count, last_end = 0, -10**9
    for s, e in intervals:
        if s >= last_end:
            count += 1; last_end = e
    return count
\`\`\``,
        back: `Sorted by START time \`x[0]\` instead of END time \`x[1]\`! One giant early activity \`(0, 100)\` blocks dozens of short activities inside it. Sort by \`key=lambda x: x[1]\`.`,
      },
      {
        front: `Find the error in this Python Fractional Knapsack sort:

\`\`\`python
items.sort(key=lambda x: x[0], reverse=True)
# items are (value, weight)
\`\`\``,
        back: `Sorts by raw \`value\` instead of \`value / weight\` ratio! Picking one massive low-density item wastes knapsack capacity. Sort by \`x[0] / x[1]\`.`,
      },
      {
        front: `Find the error in this Python Gas Station tour check:

\`\`\`python
def circuit(gas, cost):
    tank, start = 0, 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            tank = 0; start = i + 1
    return start
\`\`\``,
        back: `Never verifies total feasibility \`if sum(gas) < sum(cost): return -1\`! When total gas is less than total cost, no valid starting index exists.`,
      },
      {
        front: `Find the error in this Python Jump Game reach tracker:

\`\`\`python
def can_jump(nums):
    reach = 0
    for i, jump in enumerate(nums):
        reach = max(reach, i + jump)
    return reach >= len(nums) - 1
\`\`\``,
        back: `Updates \`reach\` even on UNREACHABLE indices! On \`[1, 0, 5, 0]\`, index \`1\` stops reach at \`1\`, yet the loop jumps from unreachable index \`2\`. Check \`if i > reach: return False\` BEFORE updating \`reach\`.`,
      },
      {
        front: `Find the error in this Python Minimum Coins greedy assumption:

\`\`\`python
# Claims greedy always finds minimum coins for ANY denomination list:
def min_coins(coins, amount):
    coins.sort(reverse=True)
    cnt = 0
    for c in coins:
        cnt += amount // c; amount %= c
    return cnt
\`\`\``,
        back: `Fails on non-canonical coin systems like \`[1, 3, 4], amount=6\` (returns \`3\` instead of \`2\`) AND ignores \`amount != 0\` when exact change is impossible! Use DP for general Coin Change.`,
      },
      {
        front: `Find the error in this Python Assign Cookies two-pointer loop:

\`\`\`python
def assign(greed, cookies):
    greed.sort(); cookies.sort()
    i = j = 0
    while i < len(greed) and j < len(cookies):
        if cookies[j] >= greed[i]: i += 1
        else: j += 1
    return i
\`\`\``,
        back: `When \`cookies[j] >= greed[i]\`, it forgets \`j += 1\`—reusing the SAME cookie for every child! Advance \`j += 1\` on every iteration.`,
      },
      {
        front: `Find the error in this Python Huffman Coding heap loop:

\`\`\`python
while len(pq) > 1:
    a = heapq.heappop(pq)
    b = heapq.heappop(pq)
    cost = a + b
    heapq.heappush(pq, a + b)
return cost
\`\`\``,
        back: `Overwrites \`cost = a + b\` instead of accumulating \`cost += a + b\`, returning only the final merge weight instead of the total tree cost!`,
      },
      {
        front: `Find the error in this Python Minimum Platforms check:

\`\`\`python
# Pairs arr[i] with dep[i] together without sorting independently:
for a, d in zip(arr, dep): ...
\`\`\``,
        back: `Keeping each train's arrival/departure zipped misses simultaneous overlaps when earlier trains stay past later trains! Sort \`arr\` and \`dep\` separately and sweep two pointers.`,
      },
      {
        front: `Find the error in this Python Job Sequencing profit-greedy slot assignment:

\`\`\`python
# Sorts jobs by deadline ascending instead of profit descending
jobs.sort(key=lambda j: j.deadline)
\`\`\``,
        back: `To maximize total profit, sort jobs by \`profit\` DESCENDING and place each job in the latest free slot \`<= deadline\`, not by earliest deadline first.`,
      },
      {
        front: `Find the error in this Python Interval Scheduling overlap comparison:

\`\`\`python
intervals.sort(key=lambda x: x[1])
last_end = 0
# intervals may include negative start coordinates [-5, -1]
\`\`\``,
        back: `Initializing \`last_end = 0\` skips valid intervals with negative timestamps like \`(-5, -1)\`! Initialize \`last_end = float("-inf")\`.`,
      },
    ],
    quizDifficulty: 'Intermediate',
    quizQuestions: [
      {
        prompt: 'Which sorting key guarantees the maximum count of non-overlapping intervals in Activity Selection?',
        codeSnippet: 'intervals.sort(key=lambda iv: ...)',
        options: [
          'Start time ascending (iv[0])',
          'End time ascending (iv[1])',
          'Duration descending (iv[1] - iv[0])',
          'Start time descending',
          'Alphabetical label',
        ],
        correctIndex: 1,
        explanation:
          'Choosing the interval that finishes earliest maximizes available timeline space for remaining intervals.',
      },
      {
        prompt: 'What input breaks a naive greedy largest-coin-first algorithm for Minimum Coins?',
        codeSnippet: '# coins = [1, 3, 4], amount = 6',
        options: [
          'coins = [1, 5, 10], amount = 16',
          'coins = [1, 2, 5], amount = 11',
          'coins = [1, 3, 4], amount = 6',
          'coins = [1, 10, 100], amount = 25',
          'Greedy always works for all integer coin sets',
        ],
        correctIndex: 2,
        explanation:
          'Greedy picks `4 + 1 + 1` (3 coins), whereas `3 + 3` achieves `6` in just 2 coins.',
      },
      {
        prompt: 'What is the time complexity of building a Huffman tree over `n` character frequencies using `heapq`?',
        codeSnippet: 'while len(pq) > 1: heappush(pq, heappop(pq) + heappop(pq))',
        options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
        correctIndex: 2,
        explanation:
          'Each of the `n - 1` merges performs two pops and one push of cost `O(log n)`, yielding `O(n log n)`.',
      },
      {
        prompt: 'In Gas Station, when `sum(gas) >= sum(cost)` and running `tank` drops below 0 at index `i`, what becomes the next candidate start?',
        codeSnippet: 'if tank < 0:\n    tank = 0\n    start = ???',
        options: ['start + 1', 'i - 1', 'i + 1', '0', '-1'],
        correctIndex: 2,
        explanation:
          'Any start between old `start` and `i` would also fail at `i` with even less reserve, so `i + 1` is the first viable candidate.',
      },
      {
        prompt: 'In `can_jump(nums)`, why must `if i > reach: return False` come BEFORE `reach = max(reach, i + nums[i])`?',
        codeSnippet: 'for i, jump in enumerate(nums): ...',
        options: [
          'To skip negative numbers',
          'Because you cannot launch a jump from index i if index i itself was never reachable',
          'To convert O(n) into O(log n)',
          'Because enumerate starts at index 1',
          'To sort nums in-place',
        ],
        correctIndex: 1,
        explanation:
          'Once `i` exceeds `reach`, a gap of zeros blocked progress before reaching `i`, making all later indices unreachable.',
      },
    ],
  },

  // ==================== MODULE 18 ====================
  {
    title: 'Memoization, Tabulation, Space Optimization, Knapsack, Subsequences, Grids, Trees & Bitmask DP',
    subject: '18. Dynamic Programming (DP)',
    curriculumTopic: '0/1 Knapsack',
    rawContent:
      'Dynamic Programming covers overlapping subproblems, optimal substructure, memoization (top-down), tabulation (bottom-up), 1D space optimization, Fibonacci, Climbing Stairs, House Robber, Frog Jump, 0/1 Knapsack, Unbounded Knapsack, Subset Sum, Partition Equal Subset Sum, Coin Change, Longest Common Subsequence (LCS), Longest Increasing Subsequence (LIS), Longest Palindromic Subsequence, Edit Distance, Matrix Chain Multiplication (MCM), DP on Grids, DP on Trees, DP on Stocks, and Bitmask DP.',
    summary: `Dynamic Programming optimizes recursive problems exhibiting **Overlapping Subproblems** and **Optimal Substructure**. Two equivalent formulations bridge theory to production speed: Top-Down **Memoization** (recursive states + \`dict\` / \`@lru_cache\`) and Bottom-Up **Tabulation** (iterative loops over state tables, followed by rolling 1D **Space Optimization** when row \`i\` depends only on row \`i - 1\`).

Key state families organize all DP patterns cleanly:
- **1D Linear DP**: Fibonacci, Climbing Stairs, House Robber, Frog Jump, and \`O(n log n)\` Patience Sorting LIS (\`bisect_left\`).
- **Knapsack & Counting**: Notice the single loop direction that distinguishes **0/1 Knapsack / Subset Sum** (iterate capacity \`w\` *backwards* from \`W..wt\`) from **Unbounded Knapsack / Coin Change** (iterate \`w\` *forwards* \`wt..W\`).
- **2D String & Grid DP**: LCS, Longest Palindromic Subsequence (\`LCS(s, s[::-1])\`), Edit Distance, and Unique/Min-Path Grids.
- **Structural & Advanced DP**: Interval **Matrix Chain Multiplication** (by chain length \`L = 2..n\`), **DP on Trees** (House Robber III take/skip tuples), **DP on Stocks** (hold/rest/cooldown states), and **Bitmask DP** (\`O(n^2 * 2^n)\` TSP/assignment over subset masks).`,
    codeExample: `# 0/1 Knapsack (Backward 1D), Coin Change (Forward 1D) & LCS (2D)
def knapsack_01(W: int, wt: list[int], val: list[int]) -> int:
    dp = [0] * (W + 1)
    for w_i, v_i in zip(wt, val):
        for cap in range(W, w_i - 1, -1):   # Backward -> each item at most once
            dp[cap] = max(dp[cap], v_i + dp[cap - w_i])
    return dp[W]

def coin_change(coins: list[int], amount: int) -> int:
    INF = amount + 1
    dp = [INF] * (amount + 1)
    dp[0] = 0
    for c in coins:
        for a in range(c, amount + 1):      # Forward -> unbounded coin reuse
            dp[a] = min(dp[a], 1 + dp[a - c])
    return -1 if dp[amount] == INF else dp[amount]

def lcs(a: str, b: str) -> int:
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            dp[i][j] = 1 + dp[i-1][j-1] if a[i-1] == b[j-1] else max(dp[i-1][j], dp[i][j-1])
    return dp[m][n]

print("0/1 Knapsack:", knapsack_01(5, [1, 2, 3], [6, 10, 12]))
print("Coin Change:", coin_change([1, 3, 4], 6), "LCS:", lcs("abcde", "ace"))`,
    keyConcepts: [
      {
        term: 'Backward vs Forward Loop in 1D Knapsack',
        definition:
          'Iterating capacity DOWN (`W..wt`) reads old row `dp[cap - wt]` (0/1 single use), while iterating UP (`wt..W`) reuses the same item (Unbounded Knapsack / Coin Change).',
        example: 'Reversing a single loop turns 0/1 Knapsack into Unbounded Knapsack.',
        codeSnippet: 'for cap in range(W, wt - 1, -1):  # 0/1 item rule',
      },
      {
        term: 'Patience Sorting LIS in O(n log n)',
        definition:
          'Maintain `tails[k]` as the smallest possible tail of any strictly increasing subsequence of length `k + 1`; binary search `bisect_left(tails, x)` to extend or replace.',
        example: 'Improves classic `O(n^2)` DP down to `O(n log n)`.',
        codeSnippet: 'idx = bisect_left(tails, x)\nif idx == len(tails): tails.append(x)\nelse: tails[idx] = x',
      },
      {
        term: 'Bitmask DP Subset Compression',
        definition:
          'Represent any subset of `n <= 20` items as an integer bitmask `0 .. (1 << n) - 1`, checking membership `(mask >> i) & 1` and setting `mask | (1 << j)`.',
        example: 'Solves Traveling Salesman (TSP) and task assignment cleanly.',
        codeSnippet: 'if not (mask & (1 << nxt)): next_mask = mask | (1 << nxt)',
      },
    ],
    takeaways: [
      'For `Partition Equal Subset Sum`, return `False` early if `sum(nums) % 2 == 1`, then run 1D backward Subset Sum on `sum(nums) // 2`.',
      'In Matrix Chain Multiplication, loop by subproblem chain length `L = 2..n` so split intervals `(i, k)` and `(k+1, j)` are already solved.',
      'In DP on Trees (House Robber III), return `(rob_node, skip_node)` per child in one O(n) postorder walk.',
    ],
    workedExamples: [
      {
        title: 'Edit Distance (Levenshtein) in O(m * n)',
        code: `def edit_distance(w1: str, w2: str) -> int:\n    m, n = len(w1), len(w2)\n    dp = [[0] * (n + 1) for _ in range(m + 1)]\n    for i in range(m + 1): dp[i][0] = i\n    for j in range(n + 1): dp[0][j] = j\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if w1[i - 1] == w2[j - 1]: dp[i][j] = dp[i - 1][j - 1]\n            else: dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])\n    return dp[m][n]\n\nprint("horse -> ros:", edit_distance("horse", "ros"))`,
        output: `horse -> ros: 3`,
        explanation: 'Models delete `dp[i-1][j]`, insert `dp[i][j-1]`, and replace `dp[i-1][j-1]` transitions.',
      },
      {
        title: 'Longest Increasing Subsequence in O(n log n)',
        code: `from bisect import bisect_left\ndef lis_length(nums: list[int]) -> int:\n    tails: list[int] = []\n    for x in nums:\n        pos = bisect_left(tails, x)\n        if pos == len(tails): tails.append(x)\n        else: tails[pos] = x\n    return len(tails)\n\nprint("LIS:", lis_length([10, 9, 2, 5, 3, 7, 101, 18]))`,
        output: `LIS: 4`,
        explanation: 'Strict `<` uses `bisect_left`; non-decreasing (`<=`) would use `bisect_right`.',
      },
      {
        title: 'Stock Profit with Cooldown (State Machine DP)',
        code: `def max_profit_cooldown(prices: list[int]) -> int:\n    hold, sold, rest = -10**9, 0, 0\n    for p in prices:\n        prev_sold = sold\n        sold = hold + p\n        hold = max(hold, rest - p)\n        rest = max(rest, prev_sold)\n    return max(sold, rest)\n\nprint("Cooldown profit:", max_profit_cooldown([1, 2, 3, 0, 2]))`,
        output: `Cooldown profit: 3`,
        explanation: 'Transitions `hold`, `sold` (forced cooldown next day), and `rest` in O(n) time, O(1) space.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why must 1D 0/1 Knapsack loop capacity `cap` from `W` down to `w_i`?',
        code: `for cap in range(W, w_i - 1, -1): dp[cap] = max(dp[cap], v_i + dp[cap - w_i])`,
        answer: 'Looping backward preserves previous-row values at lower indices, preventing reusing the same item twice',
        explanation: 'Going forward overwrites `dp[cap - w_i]` with the current item already included, turning it into Unbounded Knapsack.',
      },
      {
        question: 'How is Longest Palindromic Subsequence (LPS) reduced to LCS?',
        code: `# Given string s`,
        answer: 'Compute LCS(s, s[::-1])',
        explanation: 'A subsequence common to `s` and its reverse `s[::-1]` reads identically forwards and backwards.',
      },
      {
        question: 'Why does naive `O(n^2)` Matrix Chain Multiplication fail if `i` loops from `0..n-1` and `j` from `i+1..n-1`?',
        code: `dp[i][j] = min(dp[i][k] + dp[k+1][j] + ...)`,
        answer: 'dp[k+1][j] belongs to a larger row index > i that has not been computed yet',
        explanation: 'Looping by increasing interval length `L = 2..n` ensures both sub-intervals `(i..k)` and `(k+1..j)` are ready.',
      },
    ],
    flashcards: [
      {
        front: `Find the error in this Python 1D 0/1 Knapsack loop:

\`\`\`python
dp = [0] * (W + 1)
for w_i, v_i in zip(wt, val):
    for cap in range(w_i, W + 1):
        dp[cap] = max(dp[cap], v_i + dp[cap - w_i])
\`\`\``,
        back: `Forward capacity loop solves **Unbounded** Knapsack by allowing the same item to be picked multiple times! Iterate backwards \`range(W, w_i - 1, -1)\` for 0/1 Knapsack.`,
      },
      {
        front: `Find the error in this Python 2D Grid table initialization:

\`\`\`python
dp = [[0] * n] * m
dp[0][0] = 1
print(dp)
\`\`\``,
        back: `\`[[0] * n] * m\` creates \`m\` references to the SAME list object! Writing \`dp[0][0] = 1\` mutates column 0 of EVERY row. Always use \`[[0] * n for _ in range(m)]\`.`,
      },
      {
        front: `Find the error in this Python Partition Equal Subset Sum code:

\`\`\`python
def can_partition(nums):
    target = sum(nums) // 2
    dp = [True] + [False] * target
    for x in nums:
        for s in range(target, x - 1, -1):
            dp[s] = dp[s] or dp[s - x]
    return dp[target]
\`\`\``,
        back: `Forgot odd-sum check! If \`sum(nums) == 5\`, \`target = 5 // 2 = 2\` could be achievable (e.g. \`[2, 3]\`), falsely returning \`True\` when equal partition is impossible! Guard \`if sum(nums) % 2: return False\`.`,
      },
      {
        front: `Find the error in this Python Coin Change initialization:

\`\`\`python
dp = [0] * (amount + 1)
for c in coins:
    for a in range(c, amount + 1):
        dp[a] = min(dp[a], 1 + dp[a - c])
\`\`\``,
        back: `Initialized \`dp\` to \`0\`! Taking \`min(0, ...)\` keeps every \`dp[a]\` stuck at \`0\` forever. Initialize \`dp = [amount + 1] * (amount + 1); dp[0] = 0\`.`,
      },
      {
        front: `Find the error in this Python Edit Distance base-case initialization:

\`\`\`python
dp = [[0] * (n + 1) for _ in range(m + 1)]
# Starts nested loop directly at i=1..m, j=1..n
\`\`\``,
        back: `Missing row 0 and col 0 base cases! Converting \`w1[:i]\` to empty string costs \`i\` deletions (\`dp[i][0] = i\`) and \`""\` to \`w2[:j]\` costs \`j\` insertions (\`dp[0][j] = j\`).`,
      },
      {
        front: `Find the error in this Python House Robber base check:

\`\`\`python
def rob(nums):
    dp = [0] * len(nums)
    dp[0], dp[1] = nums[0], max(nums[0], nums[1])
\`\`\``,
        back: `Crashes with \`IndexError\` whenever \`len(nums) < 2\`! Use two rolling variables \`prev2, prev1 = 0, 0\` with \`prev2, prev1 = prev1, max(prev1, prev2 + x)\`.`,
      },
      {
        front: `Find the error in this Python LIS \`O(n log n)\` binary search:

\`\`\`python
pos = bisect_right(tails, x)
\`\`\`
# Problem requires STRICTLY increasing subsequence`,
        back: `\`bisect_right\` places duplicates *after* existing equal elements, counting equal numbers as strictly increasing! Use \`bisect_left\` for strict increasing LIS.`,
      },
      {
        front: `Find the error in this Python Matrix Chain Multiplication loop order:

\`\`\`python
for i in range(n):
    for j in range(i + 1, n):
        for k in range(i, j):
            dp[i][j] = min(dp[i][j], dp[i][k] + dp[k+1][j] + cost)
\`\`\``,
        back: `Top-down row order accesses \`dp[k+1][j]\` BEFORE row \`k+1\` has been computed! Iterate by chain length \`L = 2..n\` outside \`i\`.`,
      },
      {
        front: `Find the error in this Python LCS index alignment:

\`\`\`python
for i in range(1, m + 1):
    for j in range(1, n + 1):
        if a[i] == b[j]: dp[i][j] = 1 + dp[i-1][j-1]
\`\`\``,
        back: `Off-by-one string index! \`dp[i][j]\` covers prefixes \`a[:i]\` and \`b[:j]\`, whose last characters are \`a[i - 1]\` and \`b[j - 1]\`—using \`a[i]\` raises \`IndexError\` at \`i == m\`.`,
      },
      {
        front: `Find the error in this Python Bitmask DP table size for \`n\` cities:

\`\`\`python
dp = [[-1] * n for _ in range(1 << (n - 1))]
\`\`\``,
        back: `Only allocates \`1 << (n - 1)\` masks, covering half the bitmasks and raising \`IndexError\` once bit \`n - 1\` is set! Allocate \`1 << n\` rows.`,
      },
    ],
    quizDifficulty: 'Exam Ready',
    quizQuestions: [
      {
        prompt: 'What single change converts 1D 0/1 Knapsack into Unbounded Knapsack?',
        codeSnippet: 'for w_i, v_i in zip(wt, val):\n    for cap in ???:\n        dp[cap] = max(dp[cap], v_i + dp[cap - w_i])',
        options: [
          'Iterate cap forward from w_i to W instead of backward from W to w_i',
          'Sort values alphabetically',
          'Initialize dp with -1 instead of 0',
          'Take min instead of max',
          'Replace 1D dp with a queue',
        ],
        correctIndex: 0,
        explanation:
          'Iterating capacity forward allows multiple copies of item `i` to build on updated states within the same row.',
      },
      {
        prompt: 'How do you find Longest Palindromic Subsequence (LPS) length of string `s` using LCS?',
        codeSnippet: 'def lps(s: str) -> int: ...',
        options: [
          'lcs(s, s.upper())',
          'lcs(s, s[::-1])',
          'len(s) - lcs(s, s)',
          'lcs(s[:n//2], s[n//2:])',
          'edit_distance(s, s[::-1])',
        ],
        correctIndex: 1,
        explanation:
          'The longest common subsequence between `s` and reversed `s[::-1]` is automatically the longest palindromic subsequence.',
      },
      {
        prompt: 'What is the time complexity of Bitmask DP Traveling Salesman Problem over `n` cities?',
        codeSnippet: '# dp[mask][u]: 2^n subsets, n current nodes, n next transitions',
        options: ['O(n^2)', 'O(2^n)', 'O(n * 2^n)', 'O(n^2 * 2^n)', 'O(n!)'],
        correctIndex: 3,
        explanation:
          'There are `2^n * n` DP states and each state loops over up to `n` next cities, totaling `O(n^2 * 2^n)`.',
      },
      {
        prompt: 'Which `bisect` function builds a strictly increasing LIS (`<`) in O(n log n)?',
        codeSnippet: 'pos = ???(tails, x)',
        options: ['bisect_left', 'bisect_right', 'heapq.heappush', 'deque.popleft', 'set.add'],
        correctIndex: 0,
        explanation:
          '`bisect_left` replaces an equal value (`tails[pos] == x`) rather than extending after it, preserving strict inequality.',
      },
      {
        prompt: 'Why does `[[0] * n] * m` cause bugs in 2D bottom-up DP tables in Python?',
        codeSnippet: 'dp = [[0] * 4] * 3',
        options: [
          'It creates tuples instead of lists',
          'All m row references point to the exact same inner list object',
          'It allocates float instead of int',
          'It reverses row order',
          'It raises RecursionError',
        ],
        correctIndex: 1,
        explanation:
          'Multiplying a list duplicates object references rather than cloning nested lists, so editing one row mutates all rows.',
      },
    ],
  },

  // ==================== MODULE 19 ====================
  {
    title: 'Bit Manipulation, Segment Trees, Fenwick BIT, Sparse Tables, Flows, String Automatons & Range Queries',
    subject: '19. Advanced DSA Topics',
    curriculumTopic: 'Segment Trees',
    rawContent:
      'Advanced DSA Topics cover Bit Manipulation, XOR techniques, Bitmasking, Segment Trees, Lazy Propagation, Fenwick Tree (Binary Indexed Tree), Sparse Table, Monotonic Queue, Advanced Graph Algorithms, Network Flow (Dinic / Edmonds-Karp Max-Flow Min-Cut), KMP Pattern Matching, Rabin-Karp, Z Algorithm, Aho-Corasick multi-pattern automaton, Square Root Decomposition, Mo’s Algorithm offline queries, and Heavy Light Decomposition (HLD).',
    summary: `Competitive programming and systems-scale algorithmics combine algebraic tricks, range-query trees, multi-pattern automata, and offline decompositions:

1. **Bitwise Mastery & XOR**: \`x & (x - 1)\` clears the lowest set bit (Brian Kernighan), \`x & -x\` isolates the lowest set bit (powering Fenwick BIT!), \`a ^ a == 0\` cancels pairs for Single Number I/II/III, and integer bitmasks enumerate subsets cleanly.
2. **Range Queries & Updates**: **Segment Trees** (\`4 * n\`) answer arbitrary associative queries (min/max/sum) and point updates in O(log n), with **Lazy Propagation** adding O(log n) range updates; **Fenwick Trees (BIT)** compute prefix sums + point updates in half the code using \`idx += idx & -idx\`; **Sparse Tables** answer static idempotent RMQ (\`min\`/\`gcd\`) in **O(1)** time; and **Square Root Decomposition** / **Mo's Algorithm** answer complex offline queries in O((N + Q) sqrt(N)).
3. **Hard String, Flow & Tree Engines**: **KMP**, **Rabin-Karp**, and **Z Algorithm** achieve O(n + m) single-pattern matching while **Aho-Corasick** fuses a Trie with KMP failure links for simultaneous multi-pattern scanning; **Edmonds-Karp / Dinic** solves Max-Flow Min-Cut via augmenting residual paths; and **Heavy-Light Decomposition (HLD)** splits tree paths into \`O(log n)\` contiguous segments queried by a Segment Tree.`,
    codeExample: `# Segment Tree (O(log n) Point Update & Range Sum) + Fenwick BIT + XOR Bit Tricks
class SegmentTree:
    def __init__(self, nums: list[int]):
        self.n = len(nums)
        self.tree = [0] * (4 * max(1, self.n))
        if self.n:
            self._build(nums, 1, 0, self.n - 1)

    def _build(self, nums: list[int], node: int, l: int, r: int) -> None:
        if l == r:
            self.tree[node] = nums[l]; return
        mid = (l + r) // 2
        self._build(nums, 2 * node, l, mid)
        self._build(nums, 2 * node + 1, mid + 1, r)
        self.tree[node] = self.tree[2 * node] + self.tree[2 * node + 1]

    def query(self, ql: int, qr: int, node: int = 1, l: int = 0, r: int | None = None) -> int:
        if r is None: r = self.n - 1
        if qr < l or r < ql: return 0
        if ql <= l and r <= qr: return self.tree[node]
        mid = (l + r) // 2
        return self.query(ql, qr, 2 * node, l, mid) + self.query(ql, qr, 2 * node + 1, mid + 1, r)

class FenwickTree:
    def __init__(self, n: int):
        self.bit = [0] * (n + 1)
    def add(self, idx_1: int, delta: int) -> None:
        while idx_1 < len(self.bit):
            self.bit[idx_1] += delta
            idx_1 += idx_1 & -idx_1
    def prefix_sum(self, idx_1: int) -> int:
        s = 0
        while idx_1 > 0:
            s += self.bit[idx_1]
            idx_1 -= idx_1 & -idx_1
        return s

st = SegmentTree([1, 3, 5, 7, 9])
print("Sum [1..3]:", st.query(1, 3), "| Lowest bit(12):", 12 & -12)`,
    keyConcepts: [
      {
        term: 'Fenwick Lowest-Set-Bit Step (`i & -i`)',
        definition:
          'Fenwick Trees MUST use 1-based indexing (`1..n`). Point updates jump upward via `i += i & -i`, while prefix queries walk downward via `i -= i & -i`.',
        example: 'Index `0` would loop forever since `0 & -0 == 0`!',
        codeSnippet: 'while i > 0: total += bit[i]; i -= i & -i',
      },
      {
        term: 'Lazy Propagation Push Before Recursing',
        definition:
          'In range-update Segment Trees, always push pending `lazy[node]` downward to `2*node` and `2*node + 1` BEFORE visiting children.',
        example: 'Prevents stale child values from overwriting deferred range additions.',
        codeSnippet: 'if lazy[node]: push(node, l, r)',
      },
      {
        term: 'Mo’s Algorithm Block-Sorted Offline Queries',
        definition:
          'Sorting `(L, R)` queries by `(L // block, R)` bounds pointer adjustments across all queries to `O((N + Q) * sqrt(N))`.',
        example: 'Alternating odd/even block R direction cuts pointer travel further.',
        codeSnippet: 'queries.sort(key=lambda q: (q[0] // B, q[1]))',
      },
    ],
    takeaways: [
      'Remember operator precedence: `x & 1 == 0` parses as `x & (1 == 0)` in Python—always write `(x & 1) == 0`!',
      'Never use Sparse Table O(1) overlap query `min(st[l][k], st[r-(1<<k)+1][k])` for non-idempotent operations like `sum`.',
      'Always size recursive Segment Trees to `4 * n` so the deepest split never overflows.',
    ],
    workedExamples: [
      {
        title: 'Two Unique Numbers via XOR Partition Bit (Single Number III)',
        code: `def two_uniques(nums: list[int]) -> tuple[int, int]:\n    xor_all = 0\n    for x in nums: xor_all ^= x\n    diff_bit = xor_all & -xor_all\n    a = b = 0\n    for x in nums:\n        if x & diff_bit: a ^= x\n        else: b ^= x\n    return a, b\n\nprint(two_uniques([1, 2, 1, 3, 2, 5]))`,
        output: `(3, 5)`,
        explanation: 'Isolating `xor_all & -xor_all` separates `a` and `b` into distinct buckets while duplicates cancel.',
      },
      {
        title: 'Static O(1) Range Minimum Query via Sparse Table',
        code: `class SparseTable:\n    def __init__(self, nums: list[int]):\n        n = len(nums)\n        K = n.bit_length()\n        self.st = [nums[:]]\n        for k in range(1, K):\n            prev = self.st[k - 1]\n            step = 1 << (k - 1)\n            self.st.append([min(prev[i], prev[i + step]) for i in range(n - (1 << k) + 1)])\n    def query_min(self, l: int, r: int) -> int:\n        k = (r - l + 1).bit_length() - 1\n        return min(self.st[k][l], self.st[k][r - (1 << k) + 1])\n\nst = SparseTable([4, 2, 7, 1, 9, 3])\nprint("Min [1..4]:", st.query_min(1, 4))`,
        output: `Min [1..4]: 1`,
        explanation: 'Overlapping two `2^k` blocks covers `[l, r]` in O(1) because `min(x, x) == x` (idempotent).',
      },
      {
        title: 'Edmonds-Karp Max Flow Using Residual BFS',
        code: `from collections import deque\ndef max_flow(n: int, cap: list[list[int]], s: int, t: int) -> int:\n    flow = 0\n    while True:\n        parent = [-1] * n; parent[s] = -2\n        q = deque([(s, 10**18)])\n        aug = 0\n        while q:\n            u, f = q.popleft()\n            for v in range(n):\n                if parent[v] == -1 and cap[u][v] > 0:\n                    parent[v] = u\n                    nf = min(f, cap[u][v])\n                    if v == t: aug = nf; break\n                    q.append((v, nf))\n            if aug: break\n        if not aug: break\n        flow += aug; cur = t\n        while cur != s:\n            p = parent[cur]; cap[p][cur] -= aug; cap[cur][p] += aug; cur = p\n    return flow\n\ncap = [[0,10,5,0],[0,0,15,10],[0,0,0,10],[0,0,0,0]]\nprint("Max flow:", max_flow(4, cap, 0, 3))`,
        output: `Max flow: 15`,
        explanation: 'Reverse edges `cap[cur][p] += aug` allow flow cancellation to find true maximum s-t flow.',
      },
    ],
    exampleQuestions: [
      {
        question: 'Why does `while idx >= 0: idx -= idx & -idx` hang in a Fenwick Tree?',
        code: `# idx reaches 0`,
        answer: '0 & -0 equals 0 forever, causing an infinite loop on index 0',
        explanation: 'Fenwick Trees are strictly 1-indexed (`1..n`), so loops terminate at `idx > 0`.',
      },
      {
        question: 'Why does `if x & 1 == 0:` print False even when `x = 4`?',
        code: `x = 4\nprint(x & 1 == 0)`,
        answer: '== has higher precedence than &, so Python runs 4 & (1 == 0) == 4 & False == 0 (False)',
        explanation: 'Always wrap bitwise checks in parentheses: `(x & 1) == 0`.',
      },
      {
        question: 'Why does Aho-Corasick build BFS failure links over a Trie?',
        code: `# Multi-pattern string matcher`,
        answer: 'On a mismatch, failure links jump immediately to the longest matching suffix present in the Trie without backtracking the text pointer',
        explanation: 'Combining Trie edges + KMP failure links finds all dictionary patterns simultaneously in O(text + total_matches).',
      },
    ],
    flashcards: [
      {
        front: `Find the error in this Python Bitwise even-number check:

\`\`\`python
def is_even(x):
    return x & 1 == 0
print(is_even(4))
\`\`\``,
        back: `Operator precedence bug! \`==\` binds tighter than \`&\`, evaluating \`4 & (1 == 0)\` -> \`4 & 0\` -> \`0\` (falsy!) or \`False\`. Wrap parentheses: \`(x & 1) == 0\`.`,
      },
      {
        front: `Find the error in this Python Fenwick Tree \`prefix_sum\`:

\`\`\`python
def prefix_sum(bit, i):
    s = 0
    while i >= 0:
        s += bit[i]
        i -= i & -i
    return s
\`\`\``,
        back: `Infinite loop when \`i == 0\`! Because \`0 & -0 == 0\`, \`i\` never drops below \`0\`. Use \`while i > 0:\` on a 1-indexed \`bit\` array.`,
      },
      {
        front: `Find the error in this Python Segment Tree allocation:

\`\`\`python
self.tree = [0] * (2 * n)
# Uses 1-based recursive indexing (2*node and 2*node + 1)
\`\`\``,
        back: `Insufficient array size! Non-power-of-two \`n\` leaves nodes at bottom levels with indices exceeding \`2 * n\`, raising \`IndexError\`. Allocate \`4 * n\` slots for recursive 1-indexed Segment Trees.`,
      },
      {
        front: `Find the error in this Python Lazy Propagation query:

\`\`\`python
def query(node, l, r, ql, qr):
    if qr < l or r < ql: return 0
    if ql <= l and r <= qr: return tree[node]
    mid = (l + r) // 2
    return query(2*node, l, mid, ql, qr) + query(2*node+1, mid+1, r, ql, qr)
\`\`\``,
        back: `Never calls \`push(node, l, r)\` before splitting into children! Pending \`lazy[node]\` updates haven't reached child nodes yet, returning stale range sums.`,
      },
      {
        front: `Find the error in this Python Sparse Table usage:

\`\`\`python
# Trying O(1) range query for SUM using two overlapping 2^k blocks:
return st[k][l] + st[k][r - (1 << k) + 1]
\`\`\``,
        back: `Double-counts overlapping elements! Overlapping O(1) Sparse Table lookup ONLY works for **idempotent** operations like \`min\`, \`max\`, or \`gcd\`. Range sums take O(log n) decomposition.`,
      },
      {
        front: `Find the error in this Python Max-Flow augmenting path update:

\`\`\`python
while cur != s:
    p = parent[cur]
    cap[p][cur] -= aug
    cur = p
\`\`\``,
        back: `Forgot to add flow back to the reverse residual edge \`cap[cur][p] += aug\`! Without reverse edges, Edmonds-Karp / Dinic cannot undo greedy routing choices and misses the true max flow.`,
      },
      {
        front: `Find the error in this Python Brian Kernighan bit-count loop:

\`\`\`python
count = 0
while n:
    n = n & (n + 1)
    count += 1
\`\`\``,
        back: `Uses \`n & (n + 1)\` (clears trailing ones) instead of \`n & (n - 1)\` (clears the lowest set 1-bit)!`,
      },
      {
        front: `Find the error in this Python KMP LPS fallback step:

\`\`\`python
# Mismatch while j > 0:
j = 0
\`\`\``,
        back: `Resetting \`j = 0\` throws away known matching prefix overlaps and reverts to brute-force behavior! Fall back via \`j = lps[j - 1]\`.`,
      },
      {
        front: `Find the error in this Python Mo's Algorithm query sort:

\`\`\`python
queries.sort(key=lambda q: q[0])  # sorts purely by L
\`\`\``,
        back: `Sorting by exact \`L\` sends \`R\` bouncing across the whole array every query (` + "`O(N * Q)`" + `)! Group \`L\` into blocks of \`B = int(sqrt(n))\`: \`key=lambda q: (q[0] // B, q[1])\`.`,
      },
      {
        front: `Find the error in this Python Heavy-Light Decomposition path query:

\`\`\`python
# Swaps u, v when depth[u] < depth[v] instead of depth[head[u]] < depth[head[v]]
if depth[u] < depth[v]:
    u, v = v, u
\`\`\``,
        back: `Must climb the node whose **chain head** \`head[u]\` is deeper (\`depth[head[u]] < depth[head[v]]\`), not raw \`depth[u]\`, otherwise climbing can overshoot the LCA!`,
      },
    ],
    quizDifficulty: 'Exam Ready',
    quizQuestions: [
      {
        prompt: 'What does `x & -x` compute for a positive integer `x` in a Fenwick Tree?',
        codeSnippet: 'lsb = x & -x',
        options: [
          'The highest set bit of x',
          'Clears all bits of x',
          'Isolates the lowest set bit (least significant 1-bit) of x',
          'Counts total 1-bits in x',
          'Computes two’s complement floor',
        ],
        correctIndex: 2,
        explanation:
          'Two’s complement `-x == ~x + 1` flips bits after the rightmost `1`, so `x & -x` leaves only that lowest set bit.',
      },
      {
        prompt: 'Why can a Sparse Table answer Range Minimum Queries in O(1) while Range Sum takes O(log n)?',
        codeSnippet: 'min(st[k][l], st[k][r - (1 << k) + 1])',
        options: [
          'Arrays cannot sum numbers in O(1)',
          'min() is idempotent (min(a, a) == a), so overlapping intervals do not corrupt the result',
          'sum() overflows 64-bit integers in Python',
          'Sparse Table only stores odd indices',
          'min() uses Lazy Propagation internally',
        ],
        correctIndex: 1,
        explanation:
          'Overlapping two `2^k` blocks is valid iff combining an element with itself leaves the answer unchanged (`min`, `max`, `gcd`, `|`, `&`).',
      },
      {
        prompt: 'How many elements should be allocated for a 1-indexed recursive Segment Tree over an array of length `n`?',
        codeSnippet: 'self.tree = [0] * (??? * n)',
        options: ['n', 'n + 1', '2 * n', '4 * n', 'n * n'],
        correctIndex: 3,
        explanation:
          'Padding up to the next power of two creates up to `2 * (2n)` nodes, making `4 * n` safe for any `n`.',
      },
      {
        prompt: 'What is the runtime complexity of Mo’s Algorithm over `N` elements and `Q` offline range queries?',
        codeSnippet: '# Block size B = sqrt(N)',
        options: [
          'O(N * Q)',
          'O(N + Q)',
          'O((N + Q) * sqrt(N))',
          'O(Q log N)',
          'O(N^2 log Q)',
        ],
        correctIndex: 2,
        explanation:
          'Left pointer moves `O(sqrt(N))` per query (`Q * sqrt(N)`) while Right moves monotonically `O(N)` per block (`N * sqrt(N)`).',
      },
      {
        prompt: 'In Edmonds-Karp Max Flow, why must residual capacity on the reverse edge `cap[v][u]` be increased by `aug`?',
        codeSnippet: 'cap[u][v] -= aug\ncap[v][u] += aug',
        options: [
          'To double the maximum flow value',
          'To let future augmenting paths reroute/cancel previously committed flow',
          'To convert directed graphs to DAGs',
          'To make BFS run in O(1)',
          'To sort vertices topologically',
        ],
        correctIndex: 1,
        explanation:
          'Pushing along a reverse residual edge effectively redirects flow from an earlier path so globally optimal max flow is always reached.',
      },
    ],
  },
];
