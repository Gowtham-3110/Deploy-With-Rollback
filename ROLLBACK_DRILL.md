# Rollback Drill Runbook & Evidence

This document defines how rollbacks are executed and verified for `Deploy-With-Rollback`, followed by the recorded results of the live drill.

## Rollback Policy & Trigger

- **Normal deployments**: Triggered automatically on `push` to `main` via [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml).
- **Emergency / Drill rollback**: Triggered manually via [`.github/workflows/rollback.yml`](.github/workflows/rollback.yml) (`workflow_dispatch`) without rebuilding code.
- **Target recovery point**: Any prior immutable GitHub Release tagged `deploy-<short_sha>`, or `previous` to automatically restore the release immediately preceding what is currently live.

## Step-by-Step Rollback Procedure

1. **Confirm current live state**:
   ```bash
   curl -sf https://gowtham-3110.github.io/Deploy-With-Rollback/version.json
   ```
2. **Trigger the Rollback workflow**:
   - In GitHub: **Actions -> Rollback Production -> Run workflow**
   - Set `release_tag` to `previous` (or an explicit `deploy-<short_sha>` tag)
   - Enter a clear `reason`
3. **Verify zero-rebuild restoration**:
   - Confirm `Rollback Production` downloads `site-bundle-<short_sha>.tar.gz` and `.sha256` from the target release.
   - Confirm `sha256sum -c` passes and the local HTTP smoke test passes before GitHub Pages traffic switches.
4. **Verify live production reverted**:
   ```bash
   curl -sf https://gowtham-3110.github.io/Deploy-With-Rollback/version.json
   ```
   Confirm `version`, `commitSha`, `releaseTag`, and `builtAt` match the original release (proving the exact original artefact was restored, not rebuilt).
5. **Follow-up in Git**:
   - If the bad commit should stay out of `main`, open a PR with `git revert <bad-sha>` so future `main` pushes do not reintroduce the regression.

---

## Live Drill Evidence

> Pending live execution after repository creation and initial `v1.0.0` -> `v1.1.0` -> rollback to `v1.0.0` drill on GitHub Actions.
