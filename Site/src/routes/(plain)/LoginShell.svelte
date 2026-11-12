<script lang="ts">
	import type { Snippet } from "svelte"
	import { page } from "$app/state"
	import Footer from "$components/Footer.svelte"

	const {
		name,
		children
	}: {
		name: string
		children?: Snippet
	} = $props()
</script>

<div class="page">
	<section class="form">
		<div class="w-full max-w-100 mx-auto">
			<a href="/" class="brand">
				<img src="/assets/icon" alt="" width="24" height="24" class="size-6" />
				{name}
			</a>
			{@render children?.()}
		</div>
	</section>

	<Footer data={page.data as import("../$types").LayoutData} />
</div>

<style>
	/* one centred form, filling the screen above the footer */
	.page {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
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
</style>
