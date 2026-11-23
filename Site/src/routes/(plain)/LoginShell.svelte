<script lang="ts">
	import type { Snippet } from "svelte"
	import { page } from "$app/state"
	import Banners from "$components/Banners.svelte"
	import Footer from "$components/Footer.svelte"
	import Markdown from "$components/Markdown.svelte"
	import { parse } from "$lib/markdown"

	const {
		name,
		children
	}: {
		name: string
		children?: Snippet
	} = $props()

	let data = $derived(
		page.data as import("../$types").LayoutData &
			import("./$types").LayoutData
	)
	// Admin > Notices, newest first
	let notices = $derived(data.notices ?? [])

	// UTC, so the server and the browser agree on the day
	const newsDate = (d: Date) =>
		d.toLocaleDateString("en-US", {
			month: "long",
			day: "numeric",
			year: "numeric",
			timeZone: "UTC"
		})
</script>

<div class="page">
	<!-- the public banners (these pages have no navbar to show them) -->
	{#if data.banners?.length}
		<Banners banners={data.banners} />
	{/if}

	<div class={["body", { "with-news": notices.length > 0 }]}>
		<section class="form">
			<div class="w-full max-w-100 mx-auto">
				<a href="/" class="brand">
					<img src="/assets/icon" alt="" width="24" height="24" class="size-6" />
					{name}
				</a>
				{@render children?.()}
			</div>
		</section>

		{#if notices.length > 0}
			<aside class="panel news" aria-labelledby="news-title">
				<h2 id="news-title" class="panel-head">Latest news</h2>
				{#each notices as notice (notice.id)}
					<article class="notice">
						<h3>{notice.title}</h3>
						<time datetime={new Date(notice.created).toISOString()}>
							{newsDate(new Date(notice.created))}
						</time>
						{#if notice.body}
							<div class="text">
								<Markdown blocks={parse(notice.body)} />
							</div>
						{/if}
					</article>
				{/each}
			</aside>
		{/if}
	</div>

	<Footer data={page.data as import("../$types").LayoutData} />
</div>

<style>
	/* one centred form, filling the screen above the footer; with notices, the
	   form and "Latest news" side by side (stacked on narrow screens) */
	.page {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
	}

	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
	}

	.with-news {
		@media (min-width: 1024px) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 22rem;
			align-items: center;
			gap: 3rem;
			width: 100%;
			max-width: 72rem;
			margin-inline: auto;
			padding-inline: 1.5rem;
		}
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		margin-bottom: 2.5rem;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: var(--light-text);
	}

	.form {
		display: flex;
		flex: 1;
		align-items: flex-start;
		padding: 2.5rem 1.5rem 4rem;
		@media (min-width: 1024px) {
			align-items: center;
			min-height: calc(100dvh - 4rem);
		}
		& :global(form button.btn-primary) {
			width: 100%;
			margin-top: 0.5rem;
		}
		& :global(h2) {
			font-size: 1.75rem;
			letter-spacing: -0.02em;
		}
		& :global(h2 + p) {
			padding-top: 0.5rem;
			color: var(--grey-text);
		}
	}

	.with-news .form {
		@media (min-width: 1024px) {
			padding-inline: 0;
		}
	}

	.news {
		margin: 0 1.5rem 3rem;
		overflow: clip;
		@media (min-width: 1024px) {
			margin: 0;
		}
		& h2 {
			font-size: 0.9375rem;
			font-weight: 600;
		}
	}

	.notice {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.875rem 1rem;
		& + .notice {
			border-top: 1px solid var(--accent2);
		}
		& h3 {
			font-size: 0.9375rem;
			font-weight: 600;
			line-height: 1.35;
		}
		& time {
			font-size: 0.8125rem;
			color: var(--grey-text);
		}
		& .text {
			padding-top: 0.25rem;
			font-size: 0.875rem;
			color: var(--light-text);
			/* the Markdown's own text size (on its .markdown wrapper) is for news
			   posts */
			& :global(:is(.markdown, p, li, blockquote)) {
				font-size: inherit;
				line-height: 1.5;
			}
			& :global(p) {
				padding-bottom: 0.5rem;
			}
			& :global(p:last-child) {
				padding-bottom: 0;
			}
		}
	}
</style>
