# Validation report

## Release checks

| Check | Observed result |
| --- | --- |
| Node.js v24.24.0 test runner | 149 passed, 0 failed, 0 skipped |
| Chromium test page with an isolated `/repository/` site | 2,330 assertions, 0 failures and 0 layout warnings in the final run |
| Responsive route checks | 1,260, 768, 390 and 360 CSS pixels |
| Service worker | 38 local assets cached, plus a network-disabled mock fetch test |
| Server-stopped check | A direct Bubble sort link reloaded. Next step, source view, the JavaScript worker and Home worked |
| Downloads | PNG diagram, SVG diagram and execution trace initiated in Chromium |
| Study examples | Six samples each in C, C++ and Python compiled or ran locally with expected output. Six JavaScript samples ran in the browser interpreter |
| Browser console | No application errors or warnings observed in the final checked workflows |

### Coverage

Every registered lab was instantiated using its default inputs. Tests check event snapshots, deterministic reruns and recorded source positions. Targeted assertions check sorted order, multiset preservation, record stability, search results, array shifts, pointer integrity, circular wraparound, expression evaluation, hash collisions, shortest paths, spanning forests, graph components, flow, heuristics, dynamic programming, caching, string matching, tree and heap invariants and interpreter limits. The red-black tests include 2,000 seeded deletions.

Browser checks covered opening all 130 labs, rendering the first state, stepping forward and back, jumping to middle and final states, and displaying inspector, lesson and assistant panels. Separate workflows exercised customized input, saved runs, invalid indices, forward and reverse playback, breakpoints, predictions, graph conversion, structure operations, classroom mode, races, timing, code samples, debugging scenarios, grid search, city locations, simulated memory, the builder, search and themes. Responsive checks covered 30 representative routes at each width. The desktop lab sweep covered all registered labs.

The validation process caught a module import mismatch early in development, an invalid default quadratic-probing dataset, a narrow-screen overflow, and stale editor output during worker startup. These were corrected before the final run. Timed race and worker checks now wait for a result.

## Reproduce

Run `node tests/build.mjs` and `node --test tests/*.test.js` in the project root. The recorded command output is in [test-results.txt](test-results.txt).

For the optional browser checks, run `node tests/prepare-browser.mjs`. Change to the newly printed temporary folder. Serve it using `python3 -m http.server 8088 --bind 127.0.0.1` or an equivalent tool. Open `http://localhost:8088/` in a **fresh browser profile**. Click **Full check** once and wait for the final counters. This uses sample local progress, settings and saved experiments. The separate test page is stored as text in the distribution so it cannot run accidentally from normal site navigation.

For an offline check, open the full project after the first cache installation, select a lab and stop the local server. Reload the tab. Try changing a step, opening Code and running an editor example. Restart the server to test a new build and reload after the updated worker has activated.

## Boundaries

The final application was tested in Chromium using a static project subfolder. It was not published to a GitHub account. A live GitHub Pages deployment, physical phones, Safari, Firefox, device-specific PWA installation, audio hardware, physical projector output, screen-reader behaviour, printed paper output and Java compilation were not independently verified. The checks sample interactions and inputs. They cannot guarantee every combination. See [Scope and limits](limits.md).

