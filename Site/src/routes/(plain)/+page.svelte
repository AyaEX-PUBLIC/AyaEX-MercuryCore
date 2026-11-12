<script lang="ts">
	import { page } from "$app/state"
	import Footer from "$components/Footer.svelte"
	import Head from "$components/Head.svelte"
	import Navbar from "$components/Navbar.svelte"

	const { data } = $props()

	let headline = $derived(`${data.siteName}: Revival Edition™`)

	// Doomspire Brickbattle, rendered in the AyaEX Studio (static/landing)
	const shot = (format: string) =>
		[768, 1280, 1920].map(w => `/landing/doomspire-${w}.${format} ${w}w`).join(", ")
	const sizes = "(min-width: 1024px) 58vw, calc(100vw - 2rem)"
</script>

<Head
	name={data.siteName}
	title={headline}
	exact
	description="{data.siteName}: {data.longTagline || headline}"
	ogImage="{page.url.origin}/landing/share.jpg" />

<svelte:head>
	<!-- for the design checks: a game's site -->
	<meta name="page-type" content="software" />
	<meta name="site-kind" content="gaming" />
</svelte:head>

<div class="page">
	<Navbar {data} />

	<section class="hero ctnr">
		<div class="copy">
			<h1 class="headline">
				{data.siteName}: Revival Edition<span class="tm">™</span>
			</h1>
			<div class="flex flex-wrap gap-3 pt-8">
				<a href="/register" class="btn btn-lg btn-primary">
					Create an account
					<fa fa-arrow-right></fa>
				</a>
				<a href="/login" class="btn btn-lg btn-secondary">Log in</a>
			</div>
		</div>

		<picture class="shot">
			<source type="image/avif" srcset={shot("avif")} {sizes} />
			<source type="image/webp" srcset={shot("webp")} {sizes} />
			<img
				src="/landing/doomspire-1280.webp"
				alt="Doomspire Brickbattle in {data.siteName}: four coloured towers joined by bridges, high above the clouds"
				width="1920"
				height="1035"
				fetchpriority="high" />
		</picture>
	</section>

	<Footer {data} />
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
	}

	/* one screen: the title and buttons beside the picture */
	.hero {
		display: grid;
		align-content: center;
		gap: 2rem;
		min-height: calc(100dvh - 3.5rem);
		padding-block: 2rem 3rem;
		@media (min-width: 1024px) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
			align-items: center;
			gap: 3.5rem;
			padding-block: 3rem;
		}
	}

	.copy {
		animation: enter 0.5s var(--ease) both;
		@media (max-width: 1023.9px) {
			order: 1;
		}
	}

	.headline {
		font-size: clamp(2.5rem, 4.2vw, 4rem);
		font-weight: 600;
		line-height: 1.04;
		letter-spacing: -0.035em;
		text-wrap: balance;
	}

	.tm {
		margin-left: 0.04em;
		font-size: 0.4em;
		vertical-align: 1.15em;
		letter-spacing: 0;
	}

	.shot {
		display: block;
		overflow: hidden;
		border: 1px solid var(--accent2);
		border-radius: var(--rounding-lg);
		background: var(--darker);
		& img {
			display: block;
			width: 100%;
			height: auto;
			aspect-ratio: 16 / 10;
			max-height: 70vh;
			object-fit: cover;
		}
		@media (max-width: 1023.9px) {
			& img {
				max-height: 36vh;
			}
		}
	}

	@keyframes enter {
		from {
			opacity: 0;
			translate: 0 0.5rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.copy {
			animation: none;
		}
	}
</style>
