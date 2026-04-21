/**
 * Extract the host and "owner/repo" path from a git remote URL.
 * Handles HTTPS (`https://host/owner/repo.git`), SSH scp-style (`git@host:owner/repo.git`),
 * and git:// protocols.
 *
 * @returns `{ host, repo }` or null if the URL can't be parsed.
 */
export function parseGitRemote(remoteUrl: string): { host: string; repo: string } | null {
	// SSH scp-style only: git@github.com:owner/repo.git (no :// scheme)
	const scpMatch = remoteUrl.match(/^git@([^:]+):([^/]+\/[^/]+?)(?:\.git)?$/);
	if (scpMatch) {
		return { host: scpMatch[1], repo: scpMatch[2] };
	}
	// HTTPS / git:// URLs
	try {
		const parsed = new URL(remoteUrl);
		const host = parsed.hostname;
		const repo = parsed.pathname.replace(/^\//, "").replace(/\.git$/, "");
		if (host && repo.includes("/")) return { host, repo };
	} catch {
		// not a valid URL
	}
	return null;
}

/**
 * Extract the branch name from a remote HEAD ref like "origin/main".
 * Returns the portion after the first "/" or the whole string if no "/" is present.
 */
export function parseDefaultBranch(ref: string): string {
	const slash = ref.indexOf("/");
	return slash >= 0 ? ref.slice(slash + 1) : ref;
}

export interface PrCacheContext {
	branch: string;
	repoId: string | null;
}

export function createPrCacheContext(branch: string, repoId: string | null): PrCacheContext {
	return { branch, repoId };
}

export function isSamePrCacheContext(a: PrCacheContext | undefined, b: PrCacheContext | undefined): boolean {
	if (!a || !b) return false;
	return a.branch === b.branch && a.repoId === b.repoId;
}

export function canReuseCachedPr(
	cachedPr: { number: number; url: string } | null | undefined,
	cachedContext: PrCacheContext | undefined,
	currentContext: PrCacheContext | null,
): boolean {
	return cachedPr !== undefined && currentContext !== null && isSamePrCacheContext(cachedContext, currentContext);
}
