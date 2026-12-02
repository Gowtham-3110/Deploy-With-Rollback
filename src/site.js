/**
 * Escapes HTML special characters to prevent markup injection.
 * @param {string} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Renders the static dashboard HTML for the built release metadata.
 * @param {object} meta
 * @returns {string}
 */
export function renderDashboardHtml(meta) {
  const name = escapeHtml(meta.name);
  const version = escapeHtml(meta.version);
  const shortSha = escapeHtml(meta.shortSha);
  const commitSha = escapeHtml(meta.commitSha);
  const releaseTag = escapeHtml(meta.releaseTag);
  const builtAt = escapeHtml(meta.builtAt);
  const releaseNote = escapeHtml(meta.releaseNote);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Deploy With Rollback — ${version} (${shortSha})</title>
    <style>
      :root {
        color-scheme: dark;
        --bg: #0b1020;
        --card: #141b33;
        --border: #263159;
        --text: #e6ecff;
        --muted: #98a4c7;
        --accent: #6ea8fe;
        --ok: #3dd68c;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
        background: var(--bg);
        color: var(--text);
        line-height: 1.5;
        padding: 2rem 1rem;
      }
      main {
        max-width: 760px;
        margin: 0 auto;
        display: grid;
        gap: 1.25rem;
      }
      .card {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 1.25rem 1.5rem;
      }
      .badge {
        display: inline-block;
        padding: 0.2rem 0.65rem;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 600;
        background: rgba(61, 214, 140, 0.14);
        color: var(--ok);
        border: 1px solid rgba(61, 214, 140, 0.35);
      }
      h1 { margin: 0.5rem 0 0.25rem; font-size: 1.65rem; }
      p { margin: 0.25rem 0; color: var(--muted); }
      dl {
        display: grid;
        grid-template-columns: 160px 1fr;
        gap: 0.5rem 1rem;
        margin: 1rem 0 0;
      }
      dt { color: var(--muted); font-weight: 500; }
      dd { margin: 0; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; word-break: break-all; }
      .row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        align-items: center;
        margin-top: 0.75rem;
      }
      input {
        width: 96px;
        padding: 0.45rem 0.6rem;
        border-radius: 8px;
        border: 1px solid var(--border);
        background: #0d1428;
        color: var(--text);
      }
      button {
        padding: 0.45rem 0.9rem;
        border-radius: 8px;
        border: 1px solid var(--accent);
        background: rgba(110, 168, 254, 0.16);
        color: var(--text);
        cursor: pointer;
        font-weight: 600;
      }
      code { color: var(--accent); }
    </style>
  </head>
  <body>
    <main>
      <section class="card">
        <span class="badge">LIVE ARTEFACT</span>
        <h1>${name}</h1>
        <p>${releaseNote}</p>
        <dl>
          <dt>Version</dt><dd id="meta-version">${version}</dd>
          <dt>Release Tag</dt><dd id="meta-tag">${releaseTag}</dd>
          <dt>Commit SHA</dt><dd id="meta-sha">${commitSha}</dd>
          <dt>Short SHA</dt><dd id="meta-short-sha">${shortSha}</dd>
          <dt>Built At</dt><dd id="meta-built-at">${builtAt}</dd>
          <dt>Metadata Endpoint</dt><dd><a href="./version.json" style="color: var(--accent);">./version.json</a></dd>
        </dl>
      </section>

      <section class="card">
        <h2 style="margin: 0 0 0.25rem; font-size: 1.15rem;">Math Utilities Verification</h2>
        <p>Powered directly by <code>./lib/index.js</code> packaged in this build artefact.</p>
        <div class="row">
          <input id="num-a" type="number" value="6" aria-label="First number" />
          <input id="num-b" type="number" value="7" aria-label="Second number" />
          <button id="calc-btn" type="button">Calculate</button>
        </div>
        <p id="calc-output" style="margin-top: 0.85rem; color: var(--text);"></p>
      </section>
    </main>
    <script type="module" src="./client.js"></script>
  </body>
</html>
`;
}
