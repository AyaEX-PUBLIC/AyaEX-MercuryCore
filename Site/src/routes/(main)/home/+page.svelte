<script lang="ts">
	// The home page, laid out like Roblox's: a greeting, your friends, rows of
	// games, then the shoutbox (Roblox's feed) beside the news.

	import Head from "$components/Head.svelte"
	import Place from "$components/Place.svelte"
	import Shoutbox from "$components/Shoutbox.svelte"
	import fade from "$lib/fade"
	import { encode } from "$lib/urlName"

	const { data } = $props()

	let { user } = $derived(data)

	// people in game first, then online, then everyone else
	const statusOrder = { Playing: 0, Online: 1, Offline: 2 }
	const presence = { Playing: "In game", Online: "Online", Offline: "" }
	let friends = $derived(
		data.friends.toSorted(
			(a, b) => statusOrder[a.status] - statusOrder[b.status]
		)
	)

	// UTC, so the server and the browser agree on the day
	const newsDate = (d: Date) =>
		d.toLocaleDateString("en-US", {
			month: "long",
			day: "numeric",
			year: "numeric",
			timeZone: "UTC"
		})
</script>

<Head name={data.siteName} title="Home" />

<div class="ctnr">
	<header class="hello">
		<a href="/user/{user.username}" class="me" aria-label="Your profile">
			<img src="/api/avatar/{user.username}" alt="" />
		</a>
		<h1>{data.greet}</h1>
	</header>

	<section class="row" aria-labelledby="friends-title">
		<div class="row-head">
			<h2 id="friends-title">Friends ({friends.length})</h2>
			<a href="/user/{user.username}/friends">See all</a>
		</div>
		{#if friends.length > 0}
			<div class="strip friends">
				{#each friends.slice(0, 24) as friend, num (friend.username)}
					<a
						in:fade|global={{ num, total: friends.length }}
						href="/user/{friend.username}"
						class="friend light-text">
						<span class={["head", friend.status]}>
							<img
								src="/api/avatar/{friend.username}"
								alt=""
								loading="lazy" />
						</span>
						<span class="name">{friend.username}</span>
						{#if presence[friend.status]}
							<span class={["presence", friend.status]}>
								{presence[friend.status]}
							</span>
						{/if}
					</a>
				{/each}
			</div>
		{:else}
			<p class="none">No friends yet</p>
		{/if}
	</section>

	{#each data.rows as row (row.key)}
		<section class="row" aria-labelledby="{row.key}-title">
			<div class="row-head">
				<h2 id="{row.key}-title">{row.title}</h2>
				<a href="/games?sort={row.key}">See all</a>
			</div>
			<div class="strip games">
				{#each row.places as place, num (place.id)}
					<div class="card">
						<Place {place} {num} total={row.places.length} />
					</div>
				{/each}
			</div>
		</section>
	{/each}

	<div class={["bottom", { "with-news": data.news.length > 0 }]}>
		{#if data.shoutbox.channels.length > 0}
			{#key data.shoutbox.channel}
				<Shoutbox {user} initial={data.shoutbox} />
			{/key}
		{:else}
			<section class="panel min-w-0">
				<div class="panel-head"><span>Shoutbox</span></div>
				<div class="empty m-4">
					<b>No channels yet</b>
				</div>
			</section>
		{/if}

		{#if data.news.length > 0}
			<section class="panel overflow-clip self-start">
				<div class="panel-head">
					<span>News</span>
					<a href="/news">See all</a>
				</div>
				{#each data.news as post, num (post.id)}
					<a
						in:fade|global={{ num, total: data.news.length }}
						href="/news/{post.id}/{encode(post.title)}"
						class="post light-text">
						<span class="title">{post.title}</span>
						<span class="date">{newsDate(post.published)}</span>
					</a>
				{/each}
			</section>
		{/if}
	</div>
</div>

<style>
	.hello {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		margin-bottom: 2.5rem;
		& h1 {
			min-width: 0;
			font-size: 2.25rem;
			font-weight: 700;
			line-height: 1.15;
			overflow-wrap: anywhere;
		}
		@media (max-width: 639.9px) {
			gap: 1rem;
			margin-bottom: 2rem;
			& h1 {
				font-size: 1.625rem;
			}
		}
	}

	.me {
		flex-shrink: 0;
		width: 7rem;
		aspect-ratio: 1;
		overflow: hidden;
		background: var(--accent);
		border: 1px solid var(--accent2);
		border-radius: 999px;
		transition: border-color 0.15s;
		&:hover {
			border-color: var(--accent3);
		}
		& img {
			width: 100%;
			height: 100%;
			object-fit: cover;
		}
		@media (max-width: 639.9px) {
			width: 4.5rem;
		}
	}

	.row + .row {
		margin-top: 2.5rem;
	}

	.row-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1rem;
		& h2 {
			font-size: 1.375rem;
			font-weight: 600;
		}
		& a {
			flex-shrink: 0;
			font-size: 0.9375rem;
			color: var(--grey-text);
			transition: color 0.15s;
			&:hover {
				color: var(--light-text);
			}
		}
	}

	.none {
		font-size: 0.9375rem;
		color: var(--grey-text);
	}

	/* a row that scrolls sideways when it doesn't fit, as on Roblox */
	.strip {
		display: grid;
		grid-auto-flow: column;
		gap: 1rem;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x proximity;
		scrollbar-width: thin;
		/* room for the hover lift and focus rings */
		padding: 0.25rem 0.125rem 0.5rem;
		margin: -0.25rem -0.125rem -0.5rem;
		& > * {
			scroll-snap-align: start;
		}
	}

	/* six cards to a row, whatever the row holds, and at least 10rem each */
	.games {
		grid-auto-columns: max(10rem, calc((100% - 5rem) / 6));
	}

	.card {
		overflow: clip;
		border: 1px solid var(--accent2);
		border-radius: var(--rounding-lg);
		transition:
			border-color 0.15s,
			translate 0.15s;
		&:hover {
			border-color: var(--accent3);
		}
		& :global(.name) {
			font-size: 0.9375rem;
		}
		& :global(.stats) {
			font-size: 0.8125rem;
		}
		& :global(a) {
			outline-offset: -2px;
		}
	}

	.friends {
		grid-auto-columns: 6.5rem;
	}

	.friend {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		min-width: 0;
		text-align: center;
		&:hover .head {
			border-color: var(--accent3);
		}
		&:hover .name {
			color: var(--grey-text);
		}
	}

	.head {
		width: 5.5rem;
		aspect-ratio: 1;
		margin-bottom: 0.375rem;
		overflow: hidden;
		background: var(--accent);
		border: 2px solid var(--accent2);
		border-radius: 999px;
		transition: border-color 0.15s;
		&.Online {
			border-color: #38bdf8;
		}
		&.Playing {
			border-color: var(--success);
		}
		& img {
			width: 100%;
			height: 100%;
			object-fit: cover;
		}
	}

	.name {
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.875rem;
		font-weight: 500;
		transition: color 0.15s;
	}

	.presence {
		font-size: 0.75rem;
		&.Online {
			color: #38bdf8;
		}
		&.Playing {
			color: var(--success);
		}
	}

	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.card:hover {
			translate: 0 -2px;
		}
	}

	.bottom {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1.5rem;
		align-items: start;
		margin-top: 3rem;
		@media (min-width: 1024px) {
			&.with-news {
				grid-template-columns: minmax(0, 1fr) 20rem;
			}
		}
	}

	.post {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.875rem 1rem;
		outline-offset: -2px;
		transition: background-color 0.15s;
		&:hover {
			background: var(--accent);
		}
		& + .post {
			border-top: 1px solid var(--accent2);
		}
		& .title {
			display: -webkit-box;
			-webkit-line-clamp: 2;
			-webkit-box-orient: vertical;
			overflow: hidden;
			font-size: 0.9375rem;
			font-weight: 500;
			line-height: 1.35;
		}
		& .date {
			font-size: 0.8125rem;
			color: var(--grey-text);
		}
	}
</style>
