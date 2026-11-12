<script lang="ts">
	import Footer from "$components/Footer.svelte"
	import Head from "$components/Head.svelte"
	import Navbar from "$components/Navbar.svelte"

	const { data } = $props()

	let headline = $derived(`${data.siteName}: Revival Edition™`)
</script>

<Head
	name={data.siteName}
	title={headline}
	exact
	description="{data.siteName}: {data.longTagline || headline}" />

<div class="page">
	<Navbar {data} />

	<!-- one screen: the title and buttons on the plain page -->
	<section class="hero ctnr">
		<h1 class="headline">
			{data.siteName}: Revival Edition<span class="tm">™</span>
		</h1>
		<div class="flex flex-wrap justify-center gap-3 pt-8">
			<a href="/register" class="btn btn-lg btn-primary">
				Create an account
				<fa fa-arrow-right></fa>
			</a>
			<a href="/login" class="btn btn-lg btn-secondary">Log in</a>
		</div>
	</section>

	<Footer {data} />
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
	}

	.hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: calc(100dvh - 3.5rem);
		padding-block: 3rem;
		text-align: center;
		animation: enter 0.5s var(--ease) both;
	}

	.headline {
		font-size: clamp(2.75rem, 7vw, 5rem);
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

	@keyframes enter {
		from {
			opacity: 0;
			translate: 0 0.5rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hero {
			animation: none;
		}
	}
</style>
