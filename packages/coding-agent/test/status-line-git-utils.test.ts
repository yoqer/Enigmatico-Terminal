import { describe, expect, test } from "bun:test";
import {
	canReuseCachedPr,
	createPrCacheContext,
	isSamePrCacheContext,
	parseDefaultBranch,
	parseGitRemote,
} from "@oh-my-pi/pi-coding-agent/modes/components/status-line/git-utils";

describe("parseGitRemote", () => {
	test("parses HTTPS URL", () => {
		expect(parseGitRemote("https://github.com/can1357/oh-my-pi.git")).toEqual({
			host: "github.com",
			repo: "can1357/oh-my-pi",
		});
	});

	test("parses HTTPS URL without .git suffix", () => {
		expect(parseGitRemote("https://github.com/can1357/oh-my-pi")).toEqual({
			host: "github.com",
			repo: "can1357/oh-my-pi",
		});
	});

	test("parses SSH scp-style URL", () => {
		expect(parseGitRemote("git@github.com:loftiskg/oh-my-pi.git")).toEqual({
			host: "github.com",
			repo: "loftiskg/oh-my-pi",
		});
	});

	test("parses SSH scp-style URL without .git suffix", () => {
		expect(parseGitRemote("git@github.com:loftiskg/oh-my-pi")).toEqual({
			host: "github.com",
			repo: "loftiskg/oh-my-pi",
		});
	});

	test("parses ssh:// protocol URL", () => {
		expect(parseGitRemote("ssh://git@github.com/user/repo.git")).toEqual({
			host: "github.com",
			repo: "user/repo",
		});
	});

	test("parses enterprise GitHub HTTPS URL", () => {
		expect(parseGitRemote("https://github.tools.sap.com/org/repo.git")).toEqual({
			host: "github.tools.sap.com",
			repo: "org/repo",
		});
	});

	test("parses enterprise GitHub SSH scp-style URL", () => {
		expect(parseGitRemote("git@github.tools.sap.com:org/repo.git")).toEqual({
			host: "github.tools.sap.com",
			repo: "org/repo",
		});
	});

	test("parses non-GitHub hosting (GitLab)", () => {
		expect(parseGitRemote("https://gitlab.com/user/repo.git")).toEqual({
			host: "gitlab.com",
			repo: "user/repo",
		});
	});

	test("returns null for empty string", () => {
		expect(parseGitRemote("")).toBeNull();
	});

	test("returns null for malformed URL", () => {
		expect(parseGitRemote("not-a-url")).toBeNull();
	});

	test("parses HTTPS URL with dots in repo name", () => {
		expect(parseGitRemote("https://github.com/org/my.repo.name.git")).toEqual({
			host: "github.com",
			repo: "org/my.repo.name",
		});
	});

	test("parses SSH URL with dots in repo name", () => {
		expect(parseGitRemote("git@github.com:org/dotted.repo.git")).toEqual({
			host: "github.com",
			repo: "org/dotted.repo",
		});
	});
});

describe("parseDefaultBranch", () => {
	test("strips origin/ prefix from origin/main", () => {
		expect(parseDefaultBranch("origin/main")).toBe("main");
	});

	test("strips origin/ prefix from origin/master", () => {
		expect(parseDefaultBranch("origin/master")).toBe("master");
	});

	test("strips origin/ prefix from origin/develop", () => {
		expect(parseDefaultBranch("origin/develop")).toBe("develop");
	});

	test("strips upstream/ prefix", () => {
		expect(parseDefaultBranch("upstream/main")).toBe("main");
	});

	test("returns bare branch name unchanged", () => {
		expect(parseDefaultBranch("main")).toBe("main");
	});

	test("handles empty string", () => {
		expect(parseDefaultBranch("")).toBe("");
	});
});

describe("isSamePrCacheContext", () => {
	test("returns true when branch and repo match", () => {
		expect(
			isSamePrCacheContext(
				createPrCacheContext("feature/one", "/repo/.git/HEAD"),
				createPrCacheContext("feature/one", "/repo/.git/HEAD"),
			),
		).toBe(true);
	});

	test("returns false when repo changes but branch stays the same", () => {
		expect(
			isSamePrCacheContext(
				createPrCacheContext("feature/one", "/repo-a/.git/HEAD"),
				createPrCacheContext("feature/one", "/repo-b/.git/HEAD"),
			),
		).toBe(false);
	});
});

describe("canReuseCachedPr", () => {
	test("allows negative-cache reuse when context is unchanged", () => {
		expect(
			canReuseCachedPr(
				null,
				createPrCacheContext("feature/one", "/repo/.git/HEAD"),
				createPrCacheContext("feature/one", "/repo/.git/HEAD"),
			),
		).toBe(true);
	});

	test("rejects cached PR when branch changes", () => {
		expect(
			canReuseCachedPr(
				{ number: 12, url: "https://example.test/pr/12" },
				createPrCacheContext("feature/one", "/repo/.git/HEAD"),
				createPrCacheContext("feature/two", "/repo/.git/HEAD"),
			),
		).toBe(false);
	});

	test("rejects cached PR when repo context is unavailable", () => {
		expect(
			canReuseCachedPr(
				{ number: 12, url: "https://example.test/pr/12" },
				createPrCacheContext("feature/one", "/repo/.git/HEAD"),
				null,
			),
		).toBe(false);
	});
});
