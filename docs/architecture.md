# Architecture

## Execution path

1. `index.html` loads `src/app.js`, the hash router. All relative imports resolve from the current directory, including a repository subfolder. `src/ui.js` provides controls, escaped text, dialogs, preferences, download and progress helpers.
2. `src/registry.js` imports the domain modules. These register labs through `add(group, id, name, cost, idea, fields, run)` in `src/core.js`. The registry is the source for the directory, search, switcher, defaults, tests and generated inventory.
3. `execute(id, params)` validates fields and creates a fresh recorder. Each algorithm owns its working data. A recorded event snapshots the primary data, operation, explanation, focused indices, variables, cumulative counters and relevant metadata using structured cloning. Previous and next steps read the same immutable history from different indices.
4. `src/lab.js` owns the current cursor, timer, prediction state, breakpoints, optional tones, forms, inspection tabs, source lookup and exports. A saved experiment includes its id, parameter values and cursor. Reloading the saved entry recomputes the deterministic trace.
5. `src/render.js` converts a frame to accessible SVG. SVG positions are separate from links and data. Moving vertices only changes display coordinates. Animation uses object identities or slot changes to interpolate between snapshots. Tree and graph edges reference the corresponding frame's node indices.
6. `src/art.js` generates the home illustrations using projected coordinates, circuits and layered SVG. It has no external image dependencies.

## Domain modules

| Module | Responsibility |
| --- | --- |
| `linear.js` | Arrays, matrix layouts, pointer lists, stacks, queues, expressions, hash tables, bit representation and history |
| `sort.js` | Sorting, record identities and search |
| `trees.js` | Binary tree shapes, ordered and balanced trees, treaps and heaps |
| `graph.js` | Graph parsing, traversal, weighted paths, cuts, components, union and flow |
| `dynamic.js` | Recursive calls, dynamic programming, string matching |
| `advanced.js` | Multiway pages, range structures, cache policies, suffix indexes and related structures |
| `design.js` | Greedy choices, combinatorial search, backtracking and bounded optimization |
| `pathfinding.js` | Grid search, frontier history and seeded maze generation |

## Other experiences

- `tools.js` implements race controls, complexity graphs, comparisons and the RAM model. `bench.js` handles cancellable timing work. It takes the median of seven measured trials after two warm-ups. Rendering and snapshot copying are disabled. Data parsing, validation and algorithm wrapper costs remain.
- `world.js` implements the map, pathfinding UI, city and structure builder. Each location is a simplified scenario. Queue-driven locations have live arrival and service settings.
- `learn.js` provides guided activities, learning paths, teaching presets, print layouts, history, the glossary and dashboard. `games.js` provides anonymous traces, prediction entry points, fault injection and move-count challenges.
- `program.js` provides sample code and block composition. `program-worker.js` loads `interpreter.js` to parse an allowlisted subset of numeric expressions and statements. Programs have no DOM, browser or network bindings. Execution has time, source, variable, step, array and output limits.
- `sw.js` is generated from `tests/offline-template.txt` and the local runtime file list. A cache name includes the registration scope and asset fingerprint. Cache cleanup only removes earlier DATAFORGE versions for that scope. Each installation caches local modules, fonts, icons, CSS, the manifest and HTML.

## Extend a lab

Choose an unused identifier. Register text, number or select fields. Set `t.a` to an array and `t.view` to one of `cells`, `bars`, `tree`, `graph`, `list`, `ring`, `stack` or `hash`. Use `t.meta` for diagram-specific data, then record each state after its logical operation.

```js
import {add, dataset, nums} from './core.js'

add('linear', 'first-item', 'Read the first item', 'O(1) lookup',
  'Slot zero contains the first item.', dataset(), (t, p) => {
    const a = t.a = nums(p.values, 48, 1)
    t('start', 'Read the array.')
    t('read', 'Inspect slot zero.', [0], {value: a[0]})
    return a[0]
  })
```

Include the module in `registry.js`. Add result and edge-case tests, register its filename in the list at the top of `tests/build.mjs` and rebuild. The build stamps event call sites with source coordinates. The source pane removes that instrumentation when displaying the lines. A helper shared by many events can highlight the same line for several operations.

## Formats

Numeric labs use integers separated by commas, whitespace or semicolons. For an imported experiment use the configuration export in the matching lab. JSON arrays and CSV/text data can also fill the primary input. A full trace is a diagnostic export. Use the configuration to reload the experiment.

Graphs number vertices from zero. In an edge list, separate edges with commas or newlines. A row such as `0 2 7` gives an edge of weight 7. Omit weight for a unit edge. An adjacency list row such as `0: 1/3 2/5` has two neighbours. In matrices a dot means no edge and a zero is a real zero-weight edge. The graph editor updates all three representations. Builder JSON has a separate nodes-and-edges format.

