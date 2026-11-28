// tests/extensions.test.js
// Unit tests for the extension hub module (assets/extensions.js).
// Covers the previously untested metadata parsing and search filtering.
import { describe, it } from "node:test";
import assert from "node:assert";
import { parseMeta, matchesQuery } from "../assets/extensions.js";

describe("parseMeta", () => {
  it("parses @key value metadata lines", () => {
    const meta = parseMeta(
      "@name My Extension\n@version v2\n@description A test extension\n",
    );
    assert.strictEqual(meta.name, "My Extension");
    assert.strictEqual(meta.version, "v2");
    assert.strictEqual(meta.description, "A test extension");
  });

  it("returns an empty object for empty or null input", () => {
    assert.deepStrictEqual(parseMeta(""), {});
    assert.deepStrictEqual(parseMeta(null), {});
    assert.deepStrictEqual(parseMeta(undefined), {});
  });

  it("ignores lines that are not @key value pairs", () => {
    const meta = parseMeta("just some text\n@name Valid\nmore text\n");
    assert.deepStrictEqual(meta, { name: "Valid" });
  });

  it("keeps the last value for duplicate keys", () => {
    const meta = parseMeta("@name First\n@name Second\n");
    assert.strictEqual(meta.name, "Second");
  });
});

describe("matchesQuery", () => {
  it("matches case-insensitively", () => {
    assert.strictEqual(matchesQuery("Ad Blocker", "block"), true);
    assert.strictEqual(matchesQuery("Ad Blocker", "BLOCK"), true);
    assert.strictEqual(matchesQuery("Ad Blocker", "dark"), false);
  });

  it("matches substrings anywhere in the name", () => {
    assert.strictEqual(matchesQuery("Better Dark Theme", "dark"), true);
    assert.strictEqual(matchesQuery("Better Dark Theme", "theme"), true);
    assert.strictEqual(matchesQuery("Better Dark Theme", "light"), false);
  });

  it("handles null/undefined inputs safely", () => {
    assert.strictEqual(matchesQuery(null, "x"), false);
    assert.strictEqual(matchesQuery("x", null), true); // empty query shows all
    assert.strictEqual(matchesQuery(undefined, undefined), true);
  });
});
