# Rollback Drill Runbook & Evidence

This document defines how rollbacks are executed and verified for `Deploy-With-Rollback`, followed by the recorded results of the live drill executed on `2026-12-02`.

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
   - If the rolled-back commit should stay out of `main`, open a PR with `git revert <bad-sha>` so future `main` pushes do not reintroduce the change.

---

## Live Drill Evidence (Executed 2026-12-02)

### Summary Timeline

| Step | Event / Branch | Workflow Run | Outcome | Version & Artefact |
| :--- | :--- | :--- | :--- | :--- |
| 1. Deploy `v1.0.0` baseline | `push` to `main` (`94914eb`) | [CI/CD Pipeline #46922081616](https://github.com/Gowtham-3110/Deploy-With-Rollback/actions/runs/46922081616) | Build, Staging, Production all succeeded | `v1.0.0` / [`deploy-94914eb`](https://github.com/Gowtham-3110/Deploy-With-Rollback/releases/tag/deploy-94914eb) |
| 2. Verify branch protection of deploy | `push` to `feature/v1.1.0` (`cb17422`) | [CI/CD Pipeline #46922538532](https://github.com/Gowtham-3110/Deploy-With-Rollback/actions/runs/46922538532) | Build succeeded; Staging & Production **skipped** | Not deployed (non-`main` branch) |
| 3. Deploy `v1.1.0` update | `push` to `main` (`bd1cae5`) | [CI/CD Pipeline #46923228103](https://github.com/Gowtham-3110/Deploy-With-Rollback/actions/runs/46923228103) | Build, Staging, Production all succeeded | `v1.1.0` / [`deploy-bd1cae5`](https://github.com/Gowtham-3110/Deploy-With-Rollback/releases/tag/deploy-bd1cae5) |
| 4. Execute Rollback Drill | `workflow_dispatch` (`release_tag: previous`) | [Rollback Production #46926007369](https://github.com/Gowtham-3110/Deploy-With-Rollback/actions/runs/46926007369) | Restored `deploy-94914eb` with zero rebuild | Reverted live site to `v1.0.0` (`94914eb`) |

### Immutable Artefact Details

- **Baseline Release (`v1.0.0`)**:
  - Release tag: `deploy-94914eb`
  - Commit SHA: `94914eb7936f338c8de18fcb4382e88164db87aa`
  - Original build timestamp (`builtAt`): `2026-12-02T16:04:46.388Z`
  - Tarball SHA-256 (`site-bundle-94914eb.tar.gz`): `057aafbd27fa7e9ea39e1faf46587acaa7e7357b4082c4d4232058859bddc2c4`
- **Target Release Rolled Back From (`v1.1.0`)**:
  - Release tag: `deploy-bd1cae5`
  - Commit SHA: `bd1cae5f0b2d99319891f709bf4ed85ebd0faff2`
  - Build timestamp (`builtAt`): `2026-12-02T16:11:44.688Z`
  - Tarball SHA-256 (`site-bundle-bd1cae5.tar.gz`): `73dbf2ab0088b09d2cc4eeb1f563833f8630adf3aca03aab745dceb331847c7c`

### Observed Live `/version.json` Before & After Rollback

**Before rollback (`v1.1.0` live)**:
```json
{
  "name": "deploy-with-rollback",
  "version": "1.1.0",
  "commitSha": "bd1cae5f0b2d99319891f709bf4ed85ebd0faff2",
  "shortSha": "bd1cae5",
  "releaseTag": "deploy-bd1cae5",
  "builtAt": "2026-12-02T16:11:44.688Z",
  "releaseNote": "Release 1.1.0: Added subtraction helper to math utilities (rollback drill target)."
}
```

**After rollback ([Run #46926007369](https://github.com/Gowtham-3110/Deploy-With-Rollback/actions/runs/46926007369) completed)**:
```json
{
  "name": "deploy-with-rollback",
  "version": "1.0.0",
  "commitSha": "94914eb7936f338c8de18fcb4382e88164db87aa",
  "shortSha": "94914eb",
  "releaseTag": "deploy-94914eb",
  "builtAt": "2026-12-02T16:04:46.388Z",
  "releaseNote": "Automated main-branch deployment pipeline with single-artefact promotion and tested rollback (Task 03)."
}
```

Notice `builtAt` remained **`2026-12-02T16:04:46.388Z`** — confirming the exact pre-built `v1.0.0` artefact (`057aafbd27fa7e9ea39e1faf46587acaa7e7357b4082c4d4232058859bddc2c4`) was verified and redeployed without rebuilding.
