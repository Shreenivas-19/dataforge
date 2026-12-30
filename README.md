# DATAFORGE

**The Interactive Universe of Data Structures & Algorithms**

Explore 130 interactive labs and 20 additional learning and practice destinations. Everything runs in a modern browser using static files. No sign-in, install command, paid API or backend is required.

## Publish to GitHub Pages

1. Extract the ZIP. Open the extracted folder until you see `index.html` alongside `src` and `assets`.
2. Create a repository, for example `dataforge`. Use a public repository if your plan only provides Pages on public repositories.
3. Upload the **contents** of the extracted folder to the root of the `main` branch. Keep folder names and letter case unchanged. Commit the files. The repository home should list `index.html` directly.
4. Open the repository's **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/(root)**, then select **Save**.
5. Wait for the Pages deployment to finish. Open the URL shown in Settings. With the example repository name, the address follows `https://YOUR-USERNAME.github.io/dataforge/`.
6. Open **Laboratory**, press Play and try **Explore → Graphs**. A bookmarked hash route such as `#lab/avl` should also load on refresh.

Upload the extracted files themselves. Uploading the ZIP as a single repository file leaves the site without an entry page. Keep the included empty `.nojekyll` file if your upload tool supports dotfiles. No framework compilation is needed.

[GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [GitHub Pages entry files](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Run locally

Open a terminal inside the extracted folder. On Windows with Python installed, run

```powershell
py -m http.server 8080 --bind 127.0.0.1
```

On macOS or Linux, run

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Visit [http://localhost:8080/](http://localhost:8080/). Stop the preview with Ctrl+C. Any static HTTP server or a local editor's live preview also works. Opening `index.html` through a `file:` URL can block ES modules and workers.

## First classroom session

- Open **Classroom** and choose **Exam marks**. Use Next to show each shift and then rewind. Toggle the projector icon to change the input.
- Use the **Experiment** panel to enter a list. **Load steps** prepares a paused trace. **Run** starts automatic playback. **Use final values** copies a compatible final list back into the form.
- In the AVL lab, build `30, 10, 20` for a left-right rotation. Select **Inside operation** to locate comparisons, height updates and pointer changes.
- In **Algorithm race**, choose up to six compatible algorithms. **Start race** displays recorded events. **Benchmark** measures nonanimated sorting trials in a worker.
- In **Pathfinding world**, draw walls or weighted terrain and compare BFS, Dijkstra and A*. **Algorithm City** includes a KSRTC stop and hospital dispatch.
- Open **Classroom → Worksheet** or **Answer key** to print. The glossary keeps standard English terms alongside optional Kannada meanings.
- Use **Ctrl+K** or **Cmd+K** to search. With focus outside a form or button, Space toggles playback. Left and right step through recorded events. Home and End jump to the limits.

## Offline use and privacy

Load the site once over HTTPS or localhost and let the offline cache finish installing. Use the browser's install option where available. Progress, settings, up to 60 saved configurations and the builder's saved model stay in this browser profile. Private windows, clearing storage and changing origins can remove access. Export anything important. Historical source links require the internet.

The offline Forge AI assistant uses curated explanations and the current step. It has no external language model or secret key. The code editor interprets a documented numeric JavaScript subset in a dedicated worker. The other five language views are study examples. No optional server is bundled or needed.

## Development and release

Use Node.js 22 or later for development checks. No npm packages need installing. From the folder containing `package.json` run

```sh
node tests/build.mjs
node --test tests/*.test.js
```

The equivalent npm commands are `npm run build` and `npm test`. The build refreshes source coordinates, the inventory and service worker cache version **in place**. The project root is the production output. Run the build after modifying source files, then test and commit the regenerated files. In development, reload after service-worker activation to see a new version. A new deployment can require reopening the site to replace an existing cached tab.

## Documentation

- [Architecture and extension guide](docs/architecture.md)
- [Lab inventory and complexity notes](docs/inventory.md)
- [Inputs and known limitations](docs/limits.md)
- [Validation report](docs/validation.md)
- [Recorded Node test output](docs/test-results.txt)
- [Code and font licensing](LICENSE)

