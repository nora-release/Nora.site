import { getCache, type RuntimeCache } from "@vercel/functions";

const repository = "nora-release/Nora.release";
const cacheKey = "nora-release/changelog/v1";
const refreshInterval = 15 * 60_000;
const retryInterval = 60_000;

type Entry = {
  id: string;
  version: string;
  body: string;
  publishedAt?: string;
  url?: string;
};

type Release = Required<Omit<Entry, "id">>;
type Snapshot = { releases: Release[]; refreshAt: number };

function releaseNotes(body: string) {
  // The release generator appends a comparison link to the source repository.
  const notes = body
    .replace(/^#{1,6}(?:\s|&nbsp;)*\[View changes on GitHub\]\(https:\/\/github\.com\/[^\n]+\)\s*$/im, "")
    .trim();
  return /^[*_]*no significant changes\.?[*_]*$/i.test(notes) ? "" : notes;
}

async function fetchReleases(request: typeof fetch): Promise<Release[]> {
  const releases: Release[] = [];
  const signal = AbortSignal.timeout(5_000);
  for (let page = 1; ; page++) {
    const response = await request(
      `https://api.github.com/repos/${repository}/releases?per_page=100&page=${page}`,
      { headers: { Accept: "application/vnd.github+json", "User-Agent": "nora-www-changelog" }, signal },
    );
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const items = await response.json();
    if (!Array.isArray(items) || !items.length) throw new Error("Missing GitHub releases");

    for (const item of items) {
      if (!item || item.draft || item.prerelease) continue;
      const tag = item.tag_name;
      if (typeof tag !== "string" || !/^v?\d+\.\d+\.\d+$/.test(tag)) continue;
      if (typeof item.published_at !== "string" || !Number.isFinite(Date.parse(item.published_at))) continue;
      releases.push({
        version: tag.startsWith("v") ? tag : `v${tag}`,
        body: typeof item.body === "string" ? releaseNotes(item.body) : "",
        publishedAt: item.published_at,
        url: `https://github.com/${repository}/releases/tag/${tag}`,
      });
    }
    if (!response.headers.get("link")?.includes('rel="next"')) break;
  }
  if (!releases.length) throw new Error("No published Nora versions");
  return releases;
}

export function createReleaseLoader(request: typeof fetch, cache?: Pick<RuntimeCache, "get" | "set">) {
  let current: Snapshot = { releases: [], refreshAt: 0 };
  let pending: Promise<Release[]> | undefined;

  async function refresh() {
    if (cache) {
      const saved = await cache.get(cacheKey).catch(() => null) as Snapshot | null;
      if (saved && Array.isArray(saved.releases) && saved.refreshAt > current.refreshAt) current = saved;
      if (Date.now() < current.refreshAt) return current.releases;
    }

    try {
      const releases = await fetchReleases(request);
      current = { releases, refreshAt: Date.now() + refreshInterval };
    } catch (error) {
      console.warn("Could not refresh Nora releases.", error);
      current = { releases: current.releases, refreshAt: Date.now() + retryInterval };
      return current.releases;
    }

    // Keep the last good copy beyond the refresh interval for GitHub outages.
    await cache?.set(cacheKey, current, { ttl: 7 * 24 * 60 * 60 }).catch((error) => {
      console.warn("Could not cache Nora releases.", error);
    });
    return current.releases;
  }

  return async () => {
    if (Date.now() < current.refreshAt) return current.releases;
    pending ??= refresh().finally(() => { pending = undefined; });
    return pending;
  };
}

export const getReleases = createReleaseLoader(fetch, process.env.VERCEL ? getCache() : undefined);

export function mergeChangelog(archive: string, releases: Release[]): Entry[] {
  const versions = new Map<string, Entry>();
  for (const release of releases) {
    if (!versions.has(release.version)) {
      versions.set(release.version, { ...release, id: release.version });
    }
  }

  // Keep the hand-written notes and existing Markdown permalinks, including
  // versions with missing or placeholder notes on GitHub.
  const parts = archive.split(/^# (v\d+\.\d+\.\d+)[ \t]*\r?$/gm);
  for (let i = 1; i < parts.length; i += 2) {
    const version = parts[i];
    versions.set(version, {
      ...versions.get(version),
      version,
      id: version.replaceAll(".", ""),
      body: parts[i + 1].trim(),
    });
  }

  return [...versions.values()]
    .filter((entry) => entry.body)
    .sort((a, b) => b.version.localeCompare(a.version, "en", { numeric: true }));
}
