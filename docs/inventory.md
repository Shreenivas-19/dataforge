# Experiment inventory

130 runnable trace labs. Each entry has its own input form. The links use hash routes relative to the site root.

## Linear structures

- **Arrays** (`#lab/array`) · O(1) index · O(n) insert. Find an address by adding index × element width to the base. Insert from the right to avoid overwriting unread values.
- **Dynamic arrays** (`#lab/dynamic-array`) · O(1) index · O(n) insert. When full, allocate a larger block and copy. With a fixed growth factor above one, appending is amortized O(1).
- **Circular arrays** (`#lab/circular-array`) · O(1) index · O(n) insert. A head offset maps logical index i to (head + i) mod capacity. Rotating a full ring only needs a head change.
- **Sparse arrays** (`#lab/sparse`) · O(1) index · O(n) insert. Store just nonzero entries with their indices. Here the expanded row is a teaching aid.
- **Multidimensional arrays** (`#lab/matrix`) · O(n) traversal. A matrix is a sequence of row or column runs. Add a depth for multiple 2D planes.
- **Singly linked list** (`#lab/linked`) · O(n) locate · O(1) splice with known neighbours. Follow references from head to tail. An address stays with its node when links change. Drag nodes to inspect the connections.
- **Doubly linked list** (`#lab/double`) · O(n) locate · O(1) splice with known neighbours. Follow references from head to tail. An address stays with its node when links change. Drag nodes to inspect the connections.
- **Circular singly linked list** (`#lab/circular-list`) · O(n) locate · O(1) splice with known neighbours. Follow references from head to tail. An address stays with its node when links change. Drag nodes to inspect the connections.
- **Circular doubly linked list** (`#lab/circular-double`) · O(n) locate · O(1) splice with known neighbours. Follow references from head to tail. An address stays with its node when links change. Drag nodes to inspect the connections.
- **Stack** (`#lab/stack`) · O(1) end operations with a ring or linked ends. The last item added is the first removed. Think of plates or undo history.
- **Queue** (`#lab/queue`) · O(1) end operations with a ring or linked ends. A KSRTC bus queue serves the earliest arrival first.
- **Circular queue** (`#lab/ring`) · O(1) end operations with a ring or linked ends. Recycle slots with (front + size) mod capacity. The array never shifts.
- **Double-ended queue** (`#lab/deque`) · O(1) end operations with a ring or linked ends. Both ends allow insertion and removal.
- **Priority queue** (`#lab/priority`) · O(n) select maximum. Higher numbers are served first. Ties preserve arrival order. This version scans for the maximum.
- **Expression stacks** (`#lab/expression`) · O(n) stack operations. Operators wait until operands are ready. Infix uses precedence, prefix puts operators first and postfix puts them last.
- **Undo, redo & browser history** (`#lab/history-stack`) · O(1) push and pop per action. Two stacks support moving backward and forward. A new visit discards the forward branch.

## Trees & heaps

- **Binary search tree** (`#lab/bst`) · O(h) per key. Smaller keys branch left and larger keys branch right. Duplicate insertions are ignored.
- **AVL tree** (`#lab/avl`) · O(log n) per key. Restore balance when left height minus right height leaves −1 to 1. LL and RR need one rotation. LR and RL need two.
- **Red-black tree** (`#lab/rb`) · O(log n) insertion. In a left-leaning red-black tree, rotate right-leaning red links left. Split temporary four-nodes with a colour flip.
- **Splay tree** (`#lab/splay`) · O(log n) amortized. Rotate a newly inserted or accessed key toward the root to favour recent requests.
- **Binary tree shapes** (`#lab/binary-tree`) · O(n) traversal. Level-order filling gives a complete tree. A full tree has zero or two children at every node. All leaves in a perfect tree have the same depth.
- **Min heap** (`#lab/minheap`) · O(n) build · O(d log_d n) sift down. Store a complete tree in an array. Parent index = floor((i − 1) / d). Children start at d × i + 1.
- **Max heap** (`#lab/maxheap`) · O(n) build · O(d log_d n) sift down. Store a complete tree in an array. Parent index = floor((i − 1) / d). Children start at d × i + 1.
- **D-ary heap** (`#lab/dheap`) · O(n) build · O(d log_d n) sift down. Store a complete tree in an array. Parent index = floor((i − 1) / d). Children start at d × i + 1.
- **B-tree** (`#lab/btree`) · O(t logₜ n) per lookup. A page holds several sorted keys. When a page overflows, promote its middle key. Each visited page models one disk access.
- **B+ tree** (`#lab/bplus`) · O(t logₜ n) per lookup. All records live at leaf level. Internal separators repeat the smallest key in the next subtree.
- **Trie & autocomplete** (`#lab/trie`) · O(L) descent + output traversal. Follow one edge per character. All words under the reached node share your prefix.
- **Expression tree** (`#lab/expr-tree`) · O(n). A postfix operand becomes a leaf. An operator pops a right and left subtree and becomes their parent.

## Sorting

- **Bubble sort** (`#lab/bubble`) · O(n²) time · O(1) extra. Compare neighbours. Each pass moves the largest remaining key to the right. Stable · in-place rearrangement.
- **Optimized bubble sort** (`#lab/optimized`) · O(n²) time · O(1) extra. A full pass without a swap proves the data is already in order. Stable · in-place rearrangement.
- **Selection sort** (`#lab/selection`) · O(n²) time · O(1) extra. Find the minimum of the unsorted suffix and swap it into the next slot. Unstable · in-place rearrangement.
- **Insertion sort** (`#lab/insertion`) · O(n²) time · O(1) extra. Slide larger values right and insert the current key into the ordered prefix. Stable · in-place rearrangement.
- **Binary insertion sort** (`#lab/binary-insertion`) · O(n²) time · O(1) extra. Binary search finds the gap quickly. Moving the items can still take linear time per insertion. Stable · in-place rearrangement.
- **Merge sort** (`#lab/merge`) · O(n log n) time · O(n) extra. Divide into halves. Merge by choosing the smaller front value, taking the left on ties. Stable · uses auxiliary storage.
- **Quick sort** (`#lab/quick`) · O(n²) time · O(n) worst stack extra. Partition around the last key. Sort the two sides independently. Average time is O(n log n) on random permutations. Unstable · in-place rearrangement.
- **Randomized quick sort** (`#lab/random-quick`) · O(n²) time · O(n) worst stack extra. A seeded generator chooses the pivot. Expected time is O(n log n). Unstable · in-place rearrangement.
- **Heap sort** (`#lab/heap-sort`) · O(n log n) time · O(1) extra. Build a max heap and repeatedly move its root to the end. Unstable · in-place rearrangement.
- **Shell sort** (`#lab/shell`) · O(n²) time · O(1) extra. Sort spaced groups by insertion. Halve the gap until it reaches one. Unstable · in-place rearrangement.
- **Counting sort** (`#lab/counting`) · O(n + k) time · O(n + k) extra. Count each integer in a range of width k. Keep equal records in input order. Stable · uses auxiliary storage.
- **Radix sort** (`#lab/radix`) · O(d(n + 10)) time · O(n) extra. Offset negative keys, then collect stable buckets from least to most significant decimal digit. Stable · uses auxiliary storage.
- **Bucket sort** (`#lab/bucket`) · O(n²) time · O(n) extra. Map similar keys to buckets, insertion-sort each bucket and concatenate them. Stable · uses auxiliary storage.
- **Cocktail shaker sort** (`#lab/cocktail`) · O(n²) time · O(1) extra. Alternate forward and backward sweeps to fix both ends. Stable · in-place rearrangement.
- **Comb sort** (`#lab/comb`) · O(n²) time · O(1) extra. Compare distant pairs with a shrinking gap. Finish with adjacent comparisons. Unstable · in-place rearrangement.
- **Gnome sort** (`#lab/gnome`) · O(n²) time · O(1) extra. Step forward past ordered pairs. After an exchange walk back one step. Stable · in-place rearrangement.
- **Cycle sort** (`#lab/cycle`) · O(n²) time · O(1) extra. Count smaller keys to locate a record’s destination, then carry the displaced record. Unstable · in-place rearrangement.
- **Pancake sort** (`#lab/pancake`) · O(n²) time · O(1) extra. Flip a prefix to lift the largest key to the front and again to place it at the end. Unstable · in-place rearrangement.
- **Bitonic sort** (`#lab/bitonic`) · O(n log² n) time · O(log n) stack extra. Build opposite monotone runs. Compare fixed pairs to merge each bitonic sequence. Use a power-of-two size. Unstable · in-place rearrangement.
- **Odd–even sort** (`#lab/odd-even`) · O(n²) time · O(1) extra. Alternate disjoint pairs starting at even and odd indices. Stable · in-place rearrangement.
- **Bogo sort** (`#lab/bogo`) · O(40n capped) time · O(1) extra. Shuffle until sorted or until 40 shuffles have run. The uncapped version has no deterministic time bound. Unstable · in-place rearrangement.

## Graphs

- **Breadth-first search** (`#lab/bfs`) · O(V + E). A FIFO queue visits vertices in layers. With unit costs this finds minimum-hop routes.
- **Depth-first search** (`#lab/dfs`) · O(V + E). Explore one branch to its end. Return to the last unfinished vertex.
- **Dijkstra’s algorithm** (`#lab/dijkstra`) · O(V² + E). Settle the smallest tentative distance. Nonnegative weights guarantee it cannot improve later.
- **Bellman–Ford** (`#lab/bellman`) · O(VE). Relax every edge up to V − 1 times. A further improvement reveals a reachable negative cycle.
- **Floyd–Warshall** (`#lab/floyd`) · O(V³). Use each vertex as an intermediate stop. Keep a shorter route whenever one appears.
- **A* search** (`#lab/astar`) · O(V² + E). Select by g + h. Minimum edge weight times the remaining hop count is a lower bound for reachable routes.
- **Prim’s algorithm** (`#lab/prim`) · O(VE). Grow one tree by the lightest edge crossing its boundary. Restart for each disconnected component.
- **Kruskal’s algorithm** (`#lab/kruskal`) · O(E log E + V). Sort edges by weight. Union endpoints only if that avoids a cycle.
- **Topological sort** (`#lab/topo`) · O(V + E). Remove a vertex with no incoming edges and decrease the indegree of its neighbours.
- **Cycle detection** (`#lab/cycle-graph`) · O(V + E). A directed edge to an active ancestor closes a cycle. In an undirected graph skip the parent edge.
- **Connected components** (`#lab/components`) · O(V + E). Start a fresh traversal at each unseen vertex.
- **Kosaraju’s SCC** (`#lab/kosaraju`) · O(V + E). Finish DFS, reverse all edges, then visit in descending finish order to group mutually reachable vertices.
- **Tarjan’s SCC** (`#lab/tarjan`) · O(V + E). Keep unfinished vertices on a stack. A low link equal to discovery time marks a component root.
- **Bipartite check** (`#lab/bipartite`) · O(V + E). Give adjacent vertices opposite colours. A conflict identifies an odd cycle.
- **Bridges** (`#lab/bridges`) · O(V + E). An edge is a bridge when its child subtree has no alternate route to the parent or earlier vertices.
- **Articulation points** (`#lab/articulation`) · O(V + E). Remove a cut vertex and the graph gains components. Compare child low links with discovery times.
- **Disjoint-set union** (`#lab/union`) · O((V + E) α(V)). Join smaller sets to larger ones or compare ranks. Path compression shortens later lookups.
- **Edmonds–Karp max flow** (`#lab/flow`) · O(VE²). Find an augmenting path with BFS. Its smallest residual capacity limits the extra flow.

## Searching

- **Linear search** (`#lab/linear-search`) · O(n). Inspect one item at a time. The data can be in any order.
- **Binary search** (`#lab/binary`) · O(log n). Halve the sorted interval at every comparison. A linked list lacks direct access to the midpoint.
- **Jump search** (`#lab/jump`) · O(√n). Jump by blocks of about √n. Scan the first block whose end reaches the target.
- **Interpolation search** (`#lab/interpolation`) · O(n). Estimate the position using the two boundary values. Uniform keys tend to work well.
- **Exponential search** (`#lab/exponential`) · O(log n). Double the upper bound, then binary-search the remaining window.
- **Fibonacci search** (`#lab/fibonacci-search`) · O(log n). Use consecutive Fibonacci numbers to split a sorted sequence.
- **Hash lookup** (`#lab/hash-search`) · O(n build · expected O(1) lookup). Build an index of first positions. A dictionary can answer repeated lookups quickly.
- **Tree lookup** (`#lab/tree-search`) · O(n² worst build · O(h) lookup). Build an ordinary binary search tree of first positions, then compare down a path.

## Hashing & caches

- **Separate chaining** (`#lab/chaining`) · Expected O(1) · O(n) worst per operation. Each bucket can hold a chain of distinct keys. These are educational table functions, unrelated to cryptographic security.
- **Linear probing** (`#lab/probing`) · Expected O(1) · O(n) worst per operation. On collision, move one slot forward. Consecutive occupied slots form clusters. These are educational table functions, unrelated to cryptographic security.
- **Quadratic probing** (`#lab/quadratic`) · Expected O(1) · O(n) worst per operation. Try offsets 0, 1, 4, 9 and so on. Some table sizes leave unreachable empty slots. These are educational table functions, unrelated to cryptographic security.
- **Double hashing** (`#lab/double-hash`) · Expected O(1) · O(n) worst per operation. Use a second key-dependent stride coprime to the table size to visit every slot. These are educational table functions, unrelated to cryptographic security.
- **LRU cache** (`#lab/lru`) · O(capacity) eviction in this model. On a miss, evict the least recently used key.
- **LFU cache** (`#lab/lfu`) · O(capacity) eviction in this model. On a miss, evict the least frequently used key. Break ties by least recent use.

## Memory & bits

- **Bits & bytes** (`#lab/bits`) · O(w) for w bits. A byte contains eight bits. An unsigned byte stores 0 through 255. Each position is a power of two.

## Recursion

- **Factorial** (`#lab/factorial`) · O(n). Multiply n by the factorial of n − 1. Both 0! and 1! are 1.
- **Recursive Fibonacci** (`#lab/fib`) · O(2ⁿ). Two smaller calls return the previous terms. Notice how often the same argument appears.
- **Memoized Fibonacci** (`#lab/memo`) · O(n). Cache the answer for each n and reuse it instead of expanding both branches again.
- **Euclidean GCD** (`#lab/gcd`) · O(log min(a,b)). The common divisors are unchanged when a larger number is replaced with its remainder.
- **Recursive array sum** (`#lab/sum`) · O(n). Remove the last item and add it to the sum of the remaining prefix. The empty sum is 0.
- **Recursive binary search** (`#lab/recursive-binary`) · O(log n). Discard half the interval and call the same search with narrower bounds.
- **Tower of Hanoi** (`#lab/hanoi`) · O(2ⁿ). Move n − 1 disks out of the way, move the largest, then restore the smaller tower.
- **Flood fill** (`#lab/flood`) · O(rows × columns). Visit open neighbours recursively. Mark each cell before exploring to prevent a cycle.

## Dynamic programming

- **Fibonacci table** (`#lab/tabfib`) · O(n). F[i] = F[i−1] + F[i−2]. Keep earlier answers to avoid repeated calls.
- **0/1 knapsack** (`#lab/knapsack`) · O(nW). For each item and capacity, take the better of skipping it and including it exactly once.
- **Longest common subsequence** (`#lab/lcs`) · O(mn). Equal letters extend the diagonal solution. Otherwise keep the longer of the left and upper prefixes.
- **Longest increasing subsequence** (`#lab/lis`) · O(n²). For every smaller preceding key, try extending its best subsequence by one.
- **Edit distance** (`#lab/edit`) · O(mn). A deletion, insertion or substitution costs one. A letter match costs zero.
- **Matrix chain multiplication** (`#lab/chain`) · O(n³). Try each split. Add the two subproblem costs and the scalar multiplications that join them.
- **Minimum coin change** (`#lab/coins`) · O(nA). best[a] = min(best[a − coin] + 1). With 1, 3, 4 the optimum for 6 is two 3s.
- **Grid path counting** (`#lab/gridpaths`) · O(rows × columns). Only move down or right. Sum the number of ways to arrive from above and from the left.

## Algorithm design

- **Maximum subarray** (`#lab/max-sub`) · O(n log n). The best nonempty sum lies in one half or crosses the split. Compare all three possibilities.
- **Activity selection** (`#lab/activities`) · O(n log n). Pick the compatible meeting with the earliest finishing time to leave room for the rest.
- **Fractional knapsack** (`#lab/fractional`) · O(n log n). Use the highest remaining value per unit of weight. Fractions are allowed.
- **Knapsack · branch and bound** (`#lab/bound-pack`) · O(n × 2ⁿ) upper bound. Bound a branch by filling its remaining space fractionally. Prune when this cannot beat the best whole-item solution.
- **Greedy coin change** (`#lab/greedy-coins`) · O(n log n). Try the largest affordable coin. Compare 1, 3, 4 for amount 6 with the minimum coin change table.
- **Huffman coding** (`#lab/huffman`) · O(n² log n) with repeated sorting. Combine the two least frequent symbols. A left branch contributes 0 and a right branch contributes 1.
- **Rat in a maze** (`#lab/maze`) · O(rows × columns). Visit open neighbours recursively. Mark each cell before exploring to prevent a cycle.
- **N-Queens** (`#lab/queens`) · O(n! × n) upper bound. A queen attacks her column and both diagonals. Place one per row and undo choices that trap later rows.
- **Sudoku solver** (`#lab/sudoku`) · O(9ᵉ) worst for e blanks. Choose the blank with fewest candidates. Reject repeated digits in a row, column or 3 × 3 box.
- **Subset enumeration** (`#lab/subset`) · O(n × 2ⁿ) upper bound. Build a choice one item at a time. On return remove the last choice before trying another.
- **Subset sum** (`#lab/subset-sum`) · O(n × 2ⁿ) upper bound. Build a choice one item at a time. On return remove the last choice before trying another.
- **Permutations** (`#lab/permutations`) · O(n × n!). Build a choice one item at a time. On return remove the last choice before trying another.
- **Combinations** (`#lab/combinations`) · O(n × 2ⁿ) upper bound. Build a choice one item at a time. On return remove the last choice before trying another.
- **Graph colouring** (`#lab/colouring`) · O(kⁿ × E). Try one colour at a time. Neighbours cannot share a colour.
- **Travelling salesperson** (`#lab/tsp`) · O(n! × n²) upper bound. A lower bound adds cheapest possible remaining moves, ignoring conflicts. Prune when the bound reaches the incumbent.
- **Assignment problem** (`#lab/assignment`) · O(n! × n²) upper bound. A lower bound adds cheapest possible remaining moves, ignoring conflicts. Prune when the bound reaches the incumbent.

## String processing

- **Naive string matching** (`#lab/naive`) · O(mn). Try every alignment. A mismatch moves the pattern one position.
- **Knuth–Morris–Pratt** (`#lab/kmp`) · O(m + n). After a mismatch, preserve the longest suffix that already matches a pattern prefix.
- **Rabin–Karp** (`#lab/rabin`) · O(mn worst). Slide a polynomial hash one position. Equal hashes can collide, so verify the letters.
- **Z algorithm** (`#lab/z-match`) · O(m + n). Match prefixes of pattern, separator and text. Reuse the rightmost matched interval.

## Advanced structures

- **Treap** (`#lab/treap`) · Expected O(log n) per key. Keys obey BST order. Seeded priorities obey a min heap.
- **Segment tree** (`#lab/segment`) · O(log n) query / update. Split an inclusive range into disjoint covered nodes. Their sums add to the answer.
- **Fenwick tree** (`#lab/fenwick`) · O(log n) prefix / update. Subtract the lowest set bit to step between prefix blocks. Use one-based tree slots.
- **Sparse table** (`#lab/sparse-table`) · O(n log n) build · O(1) minimum. Precompute minima for power-of-two spans. Two overlapping spans cover a query because min is idempotent.
- **Bloom filter** (`#lab/bloom`) · O(k) per key. A missing bit proves absence. All bits set means possibly present. These two small educational hashes are correlated, so expect false positives.
- **Monotonic stack** (`#lab/monostack`) · O(n) amortized total. Keep unresolved indices in decreasing value order. A larger item resolves all smaller ones on top.
- **Monotonic queue** (`#lab/monoqueue`) · O(n) amortized total. Keep a decreasing deque of candidate indices for sliding-window maxima.
- **Skip list** (`#lab/skip`) · Expected O(log n) lookup. A seeded coin toss promotes keys. Move right as far as possible, then descend one level.
- **Suffix tree** (`#lab/suffix-tree`) · O(n²) simple construction. Every substring starts at a suffix. Split edges where the new suffix diverges.
- **Suffix array** (`#lab/suffix-array`) · O(n² log n) simple upper bound. Every substring starts at a suffix. Sort suffixes lexicographically and find the block with a shared prefix.
- **Interval tree** (`#lab/interval`) · O(h) first overlap lookup. Each node stores the maximum endpoint below it. Skip a left subtree whose maximum falls before the query.
- **Merkle tree** (`#lab/merkle`) · O(log n) ancestor updates. This model uses a tiny noncryptographic checksum for readability. Change a leaf and recompute only its ancestors. Real Merkle trees use cryptographic hashes.

## Standalone tools

- `#universe`
- `#learn`
- `#classroom`
- `#glossary`
- `#dashboard`
- `#memory`
- `#compare`
- `#race`
- `#complexity`
- `#city`
- `#paths`
- `#build`
- `#challenges`
- `#debug`
- `#detective`
- `#duel`
- `#predict`
- `#compose`
- `#code`
- `#history`
