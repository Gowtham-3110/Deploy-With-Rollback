import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { add, subtract, multiply, isEven, buildVersionPayload } from "../src/index.js";
import { escapeHtml, renderDashboardHtml } from "../src/site.js";

describe("math utilities", () => {
  it("adds two numbers correctly", () => {
    assert.equal(add(2, 3), 5);
    assert.equal(add(-4, 4), 0);
  });

  it("throws TypeError when add receives non-numbers", () => {
    assert.throws(() => add("2", 3), TypeError);
  });

  it("subtracts two numbers correctly", () => {
    assert.equal(subtract(10, 3), 7);
    assert.throws(() => subtract("10", 3), TypeError);
  });

  it("multiplies two numbers correctly", () => {
    assert.equal(multiply(4, 5), 20);
    assert.equal(multiply(0, 99), 0);
  });

  it("checks whether an integer is even", () => {
    assert.equal(isEven(4), true);
    assert.equal(isEven(7), false);
    assert.throws(() => isEven(1.5), TypeError);
  });
});

describe("release metadata and static site rendering", () => {
  it("builds normalized release metadata", () => {
    const payload = buildVersionPayload({
      name: "deploy-with-rollback",
      version: "1.0.0",
      commitSha: "abcdef1234567890",
      builtAt: "2026-12-02T15:00:00.000Z",
      releaseNote: "Initial release",
    });

    assert.equal(payload.shortSha, "abcdef1");
    assert.equal(payload.releaseTag, "deploy-abcdef1");
    assert.equal(payload.version, "1.0.0");
  });

  it("throws TypeError when required release metadata fields are missing", () => {
    assert.throws(() => buildVersionPayload({ name: "app" }), TypeError);
  });

  it("escapes HTML special characters and renders dashboard", () => {
    assert.equal(escapeHtml(`<script>"test"&'</script>`), "&lt;script&gt;&quot;test&quot;&amp;&#39;&lt;/script&gt;");

    const html = renderDashboardHtml({
      name: "deploy-with-rollback",
      version: "1.0.0",
      commitSha: "abcdef1234567890",
      shortSha: "abcdef1",
      releaseTag: "deploy-abcdef1",
      builtAt: "2026-12-02T15:00:00.000Z",
      releaseNote: "Safe <note>",
    });

    assert.ok(html.includes("deploy-abcdef1"));
    assert.ok(html.includes("Safe &lt;note&gt;"));
    assert.ok(html.includes("./version.json"));
  });
});
