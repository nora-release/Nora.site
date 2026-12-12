import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createReleaseLoader, mergeChangelog } from "../src/lib/changelog.ts";

const archive = readFileSync(new URL("../changelogs/en.md", import.meta.url), "utf8");
const published = "2026-12-09T13:32:44Z";
const comparison = "##### &nbsp;&nbsp;[View changes on GitHub](https://github.com/nora-release/nora/compare/a...b)";
const release = (tag: string, body: string | null = "Release notes") => ({
  tag_name: tag, body, draft: false, prerelease: false, published_at: published,
});

test("merges stable releases in version order and preserves the local archive and its links", async () => {
  const markdown = "A new release.\n\n### Highlights\n\n- **Memory** for projects.";
  const load = createReleaseLoader(async () => Response.json([
    release("v0.1.0", markdown + "\n\n" + comparison + "\n"),
    release("v0.0.15", "*No significant changes*\n\n" + comparison),
    release("v0.0.14", "Generated commit list"),
    release("v0.1.0", "Duplicate version"),
    release("staging"),
    release("v1.0.0-rc.1"),
    { ...release("v1.0.1"), prerelease: true },
    { ...release("v1.0.2"), draft: true },
    { ...release("v1.0.3"), published_at: null },
    release("v1.0.4", null),
    release("v1.0.5", "*No significant changes*"),
  ]));
  const entries = mergeChangelog(archive, await load());
  assert.equal(entries.length, 16);
  assert.deepEqual(entries[0], {
    id: "v0.1.0", version: "v0.1.0", body: markdown, publishedAt: published,
    url: "https://github.com/nora-release/Nora.release/releases/tag/v0.1.0",
  });
  assert.equal(entries[1].publishedAt, published);
  assert.match(entries[1].body, /Refined how the project sidebar opens/);
  assert.match(entries[2].body, /Fixed signing in to ChatGPT/);
  assert.equal(entries.find((entry) => entry.version === "v0.0.11")?.url, undefined);
  for (let i = 1; i <= 15; i++) {
    assert.equal(entries[i].version, "v0.0." + (16 - i));
    assert.equal(entries[i].id, "v00" + (16 - i));
  }
});

test("loads each page once for concurrent visitors and refreshes after 15 minutes", async (t) => {
  let now = Date.parse(published);
  t.mock.method(Date, "now", () => now);
  const pages: string[] = [];
  const load = createReleaseLoader(async (url) => {
    const page = new URL(String(url)).searchParams.get("page")!;
    pages.push(page);
    if (page === "1") {
      return Response.json([release("v0.10.0", "Revision " + pages.length)], {
        headers: { link: '<https://api.github.com/repos/nora-release/Nora.release/releases?page=2>; rel="next"' },
      });
    }
    return Response.json([release("v0.2.0")]);
  });
  const [first, second] = await Promise.all([load(), load()]);
  assert.deepEqual(first, second);
  assert.deepEqual(mergeChangelog("", first).map((entry) => entry.version), ["v0.10.0", "v0.2.0"]);
  now += 15 * 60_000 - 1;
  assert.equal((await load())[0].body, "Revision 1");
  assert.deepEqual(pages, ["1", "2"]);
  now++;
  assert.equal((await load())[0].body, "Revision 3");
  assert.deepEqual(pages, ["1", "2", "1", "2"]);
});

test("shares the last successful result and never replaces it with partial or failed responses", async (t) => {
  t.mock.method(console, "warn", () => {});
  let now = Date.parse(published);
  t.mock.method(Date, "now", () => now);
  const cache = new Map<string, unknown>();
  const store = {
    get: async (key: string) => cache.get(key),
    set: async (key: string, value: unknown) => { cache.set(key, structuredClone(value)); },
  };
  const saved = await createReleaseLoader(async () => Response.json([release("v0.1.0")]), store)();
  let calls = 0;
  const load = createReleaseLoader(async () => {
    calls++;
    if (calls === 1) return Response.json([release("v0.2.0")], { headers: { link: '<next>; rel="next"' } });
    if (calls === 2) return new Response(null, { status: 403 });
    if (calls === 3) return Response.json([]);
    return Response.json([release("v0.3.0")]);
  }, store);
  assert.deepEqual(await load(), saved);
  assert.equal(calls, 0);
  now += 15 * 60_000;
  assert.deepEqual(await load(), saved);
  assert.deepEqual(await load(), saved);
  assert.equal(calls, 2);
  now += 60_000;
  assert.deepEqual(await load(), saved);
  now += 60_000;
  assert.equal((await load())[0].version, "v0.3.0");
});

test("serves the archive on a cold offline start and tolerates cache failures", async (t) => {
  t.mock.method(console, "warn", () => {});
  const unavailable = async () => { throw new Error("offline"); };
  const store = { get: unavailable, set: unavailable };
  const offline = await createReleaseLoader(unavailable, store)();
  assert.equal(mergeChangelog(archive, offline).length, 15);
  const online = await createReleaseLoader(async () => Response.json([release("v0.1.0")]), store)();
  assert.equal(mergeChangelog(archive, online)[0].version, "v0.1.0");
});
