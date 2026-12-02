# Deploy Automatically with a Rollback (Task 03)

An automated CI/CD pipeline built on top of [Build-A-CI-Pipeline](https://github.com/Gowtham-3110/Build-A-CI-Pipeline) that builds **one immutable artefact**, promotes that exact artefact through **Staging** and **Production** only on pushes to `main`, publishes live to **GitHub Pages**, and supports a **zero-rebuild rollback** via GitHub Actions.

- **Live Site**: https://gowtham-3110.github.io/Deploy-With-Rollback/
- **Rollback Drill Report**: [ROLLBACK_DRILL.md](ROLLBACK_DRILL.md)

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       ├── ci-cd.yml       # Build once on all pushes/PRs; promote & deploy only from main
│       └── rollback.yml    # Manual workflow_dispatch rollback using stored release artefact
├── scripts/
│   └── build.mjs           # Builds static site + version.json into dist/
├── src/
│   ├── index.js            # Core math utilities and release metadata helper
│   ├── site.js             # Static HTML dashboard renderer
│   └── client.js           # Browser module using ./lib/index.js
├── test/
│   └── index.test.js       # Unit tests using Node's built-in test runner
├── eslint.config.mjs       # ESLint v9 flat configuration
├── package.json            # Scripts and devDependencies
├── package-lock.json       # Lockfile used by `npm ci`
└── ROLLBACK_DRILL.md       # Tested rollback procedure and recorded live drill evidence
```

## How to Run Locally

Prerequisites: **Node.js 22+** and **npm**.

```bash
# 1. Install dependencies from lockfile
npm ci

# 2. Lint source, scripts, and tests
npm run lint

# 3. Run unit tests
npm test

# 4. Build the static artefact into dist/
npm run build

# 5. Preview the built artefact locally
npx --yes serve dist
# or with Python:
python -m http.server 4173 --directory dist
```

Then open `http://127.0.0.1:4173/` (and `http://127.0.0.1:4173/version.json` to inspect embedded release metadata).

## How the Pipeline Works

Defined in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml):

1. **`ci_and_build` (runs on every `push` and `pull_request`)**
   - Runs `npm ci`, `npm run lint`, `npm test`, and `npm run build` **once**.
   - Packages `dist/` into `artifact/site-bundle-<short_sha>.tar.gz` and computes its SHA-256 digest (`site-bundle-<short_sha>.tar.gz.sha256`).
   - Uploads that single artefact via `actions/upload-artifact@v4`.
2. **`promote_staging` (runs only when `push` targets `main`)**
   - Has **no `actions/checkout`**, **no `npm ci`**, and **no `npm run build`**.
   - Downloads `site-bundle-<short_sha>`, verifies its SHA-256 checksum against the digest produced by `ci_and_build`, extracts it, serves it locally over HTTP, and verifies `/` and `/version.json` (`commitSha` match).
3. **`deploy_production` (runs only after `promote_staging` succeeds on `main`)**
   - Also has **no `actions/checkout`**, **no `npm ci`**, and **no `npm run build`**.
   - Downloads the exact same `site-bundle-<short_sha>` artefact, re-verifies the SHA-256 checksum, and deploys it to GitHub Pages (`github-pages` environment).
   - Polls the live `version.json` endpoint until the newly deployed `commitSha` is served.
   - Publishes `site-bundle-<short_sha>.tar.gz` and its `.sha256` file to a GitHub Release tagged `deploy-<short_sha>` so it can be restored later without rebuilding.

## How to Run a Rollback

Defined in [`.github/workflows/rollback.yml`](.github/workflows/rollback.yml):

1. Go to **Actions -> Rollback Production -> Run workflow** in GitHub.
2. Leave `release_tag` as `previous` (automatically selects the most recent `deploy-*` release prior to what is currently live) or enter an explicit tag (e.g. `deploy-abc1234`).
3. Enter a `reason` and run the workflow.
4. The workflow downloads the immutable `.tar.gz` and `.sha256` from that GitHub Release (**zero checkout, zero `npm ci`, zero rebuild**), verifies its SHA-256 checksum, runs a local HTTP smoke test, deploys it to GitHub Pages, and verifies that live `version.json` matches both the restored `commitSha` and the original `builtAt` timestamp.

See [ROLLBACK_DRILL.md](ROLLBACK_DRILL.md) for the step-by-step tested drill and recorded outputs.

## Design Decisions

- **Build once, promote by SHA-256**: Downstream jobs (`promote_staging`, `deploy_production`, `rollback`) intentionally omit `actions/checkout` and Node build steps so it is structurally impossible for them to rebuild the app. Every stage verifies the exact `sha256sum` of the tarball produced by `ci_and_build`.
- **GitHub Releases as immutable artefact store + GitHub Pages**: Storing each deployed tarball as a release asset under `deploy-<short_sha>` keeps the entire stack self-contained inside GitHub without external cloud credentials while giving a real public URL and deterministic `/version.json` verification endpoint.
- **`workflow_dispatch` artefact rollback over `git revert`-only rollback**: `git revert` triggers a brand-new build (which could fail if a dependency or build environment changed). Restoring a signed/checksummed release tarball guarantees byte-for-byte recovery in seconds; `git revert` can then be opened as a clean follow-up PR on `main` to keep source history aligned.
