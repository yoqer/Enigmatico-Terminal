import { beforeAll, describe, expect, it } from "bun:test";
import type { SegmentContext } from "../src/modes/components/status-line/segments";
import { renderSegment } from "../src/modes/components/status-line/segments";
import { initTheme } from "../src/modes/theme/theme";
import type { OAuthCredential } from "../src/session/auth-storage";

beforeAll(async () => {
	await initTheme();
});

function createAccountContext(): SegmentContext {
	const credential: OAuthCredential = {
		type: "oauth",
		refresh: "refresh-token",
		access: "access-token",
		email: "dev@example.com",
		accountId: "acct_1234567890",
		expires: 0,
	};

	return {
		session: {
			state: {
				model: { provider: "anthropic" },
			},
			sessionId: "session-1",
			isFastModeEnabled: () => false,
			modelRegistry: {
				isUsingOAuth: () => true,
				authStorage: {
					getAccountStatus: () => ({ activeIndex: 1, active: 2, total: 3 }),
					getAccountInfos: () => [{ credential }, { credential }, { credential }],
				},
			},
			sessionManager: undefined,
		} as unknown as SegmentContext["session"],
		width: 120,
		options: {},
		planMode: null,
		usageStats: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0,
			premiumRequests: 0,
			cost: 0,
			tokensPerSecond: null,
		},
		contextPercent: 0,
		contextWindow: 0,
		autoCompactEnabled: false,
		subagentCount: 0,
		sessionStartTime: Date.now(),
		git: {
			branch: null,
			status: null,
			pr: null,
		},
	};
}

describe("status line account segment", () => {
	it("shows provider, active account label, and active/total counts", () => {
		const rendered = renderSegment("account", createAccountContext());

		expect(rendered.visible).toBe(true);
		expect(rendered.content).toContain("Anthropic");
		expect(rendered.content).toContain("dev@example.com");
		expect(rendered.content).toContain("(2/3)");
	});
});
