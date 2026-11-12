import { describe, expect, test } from "bun:test"
import {
	commentEmbed,
	moderationEmbed,
	registrationEmbed,
	shoutEmbed,
} from "./discordEmbeds"

const site = {
	origin: "https://example.test",
	name: "AyaEX",
	currencySymbol: "$",
}

describe("every embed", () => {
	test("says who did it, links where to look, and names the site", () => {
		const e = shoutEmbed(site, {
			username: "Mollomm1",
			body: "hello",
			channel: { id: "abc", name: "general" },
		})
		expect(e.author).toEqual({
			name: "Mollomm1",
			url: "https://example.test/user/Mollomm1",
		})
		expect(e.title).toBe("Shoutbox message")
		expect(e.url).toBe("https://example.test/home?channel=abc")
		expect(e.footer.text).toBe("AyaEX")
	})
})

describe("written text", () => {
	test("is escaped, so it can't ping or link", () => {
		const e = commentEmbed(site, {
			id: "c1",
			username: "AyaPlayer",
			content: "@everyone [free](https://evil.test) **bold**",
			on: { kind: "forum", category: "General" },
		})
		expect(e.description).toBe(
			"\\@everyone \\[free\\]\\(https\\:\\/\\/evil\\.test\\) \\*\\*bold\\*\\*"
		)
		expect(e.url).toBe("https://example.test/comment/c1")
	})

	test("long text is cut", () => {
		const e = commentEmbed(site, {
			id: "c1",
			username: "AyaPlayer",
			content: "a".repeat(5000),
			on: { kind: "asset", id: 12, name: "Hat" },
		})
		expect(e.description?.length).toBe(2000)
		expect(e.fields[0].value).toBe("[Hat](https://example.test/catalog/12)")
	})
})

describe("replies", () => {
	test("a shoutbox reply shows what it answers", () => {
		const e = shoutEmbed(site, {
			username: "AyaPlayer",
			body: "same",
			channel: { id: "abc", name: "general" },
			replyTo: { author: "Mollomm1", body: "who's online?" },
		})
		expect(e.title).toBe("Shoutbox reply")
		expect(e.fields[1]).toEqual({
			name: "Replying to",
			value: "[Mollomm1](https://example.test/user/Mollomm1): who\\'s online\\?",
		})
	})

	test("a comment reply links the comment it answers", () => {
		const e = commentEmbed(site, {
			id: "c2",
			username: "AyaPlayer",
			content: "yes",
			on: { kind: "reply", parent: "c1", parentAuthor: "Mollomm1" },
		})
		expect(e.title).toBe("New reply")
		expect(e.fields[0].value).toBe(
			"[Mollomm1's comment](https://example.test/comment/c1)"
		)
	})
})

describe("moderation", () => {
	test("a ban shows until when; a warning doesn't", () => {
		const until = new Date("2026-12-01T00:00:00Z")
		const ban = moderationEmbed(site, {
			username: "AyaPlayer",
			action: "Ban",
			reason: "spam",
			moderator: "Mollomm1",
			until,
		})
		expect(ban.title).toBe("Ban given")
		expect(ban.fields.map(f => f.name)).toEqual(["User", "Until"])
		expect(ban.fields[1].value).toBe(`<t:${until.getTime() / 1000}:f>`)
		const warning = moderationEmbed(site, {
			username: "AyaPlayer",
			action: "Warning",
			reason: "spam",
			moderator: "Mollomm1",
			until,
		})
		expect(warning.fields.map(f => f.name)).toEqual(["User"])
	})

	test("an unban has no reason", () => {
		const e = moderationEmbed(site, {
			username: "AyaPlayer",
			action: "Unban",
			moderator: "Mollomm1",
		})
		expect(e.title).toBe("Unban")
		expect(e.description).toBeUndefined()
	})
})

test("a registration says how the account got in", () => {
	const e = registrationEmbed(site, {
		username: "New_one",
		key: "Open registration",
	})
	expect(e.title).toBe("New account")
	expect(e.fields).toEqual([
		{ name: "Joined with", value: "Open registration", inline: true },
	])
})
