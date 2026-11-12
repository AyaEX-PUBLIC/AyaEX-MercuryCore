<script lang="ts">
	import type { Snippet } from "svelte"
	import { page } from "$app/state"
	import Footer from "$components/Footer.svelte"

	const {
		name,
		tagline = "",
		descriptions = [],
		children
	}: {
		name: string
		/** Shown with the descriptions beside the form; login and register show neither */
		tagline?: string
		descriptions?: [string, string][]
		/** No longer used; kept for compatibility */
		pad?: boolean
		children?: Snippet
	} = $props()

	const split = $derived(!!(tagline || descriptions.length))
</script>

{#snippet brand()}
	<a href="/" class="brand">
		<img src="/assets/icon" alt="" width="24" height="24" class="size-6" />
		{name}
	</a>
{/snippet}

<div class="page">
	<div class={["shell", { split }]}>
		{#if split}
			<!-- what the page is for, beside the form on wide screens -->
			<section class="aside <lg:hidden">
				{@render brand()}
				<div class="mt-auto pt-16">
					{#if tagline}
						<span class="badge mb-3">
							{tagline}
							<span class="version">{page.data.version}</span>
						</span>
					{/if}
					<dl class="grid gap-2 max-w-110">
						{#each descriptions as [title, description]}
							<div class="item">
								<dt class="font-600">{title}</dt>
								<dd class="grey-text text-sm m-0 pt-1">{description}</dd>
							</div>
						{/each}
					</dl>
				</div>
			</section>
		{/if}

		<section class="form">
			<div class="w-full max-w-100 mx-auto">
				<div class={["pb-10", { "lg:hidden": split }]}>{@render brand()}</div>
				{@render children?.()}
			</div>
		</section>
	</div>

	<Footer data={page.data as import("../$types").LayoutData} />
</div>

<style>
	/* fills the screen above the footer */
	.page {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
	}

	.shell {
		display: grid;
		flex: 1;
		@media (min-width: 1024px) {
			min-height: calc(100dvh - 4rem);
			&.split {
				grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			}
		}
	}

	.aside {
		display: flex;
		flex-direction: column;
		padding: 2rem 3rem 3rem;
		background: var(--darker);
		border-right: 1px solid var(--accent2);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		align-self: flex-start;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: var(--light-text);
	}

	.item {
		padding: 0.875rem 1.125rem;
		background: var(--background);
		border: 1px solid var(--accent2);
		border-radius: var(--rounding-lg);
	}

	.form {
		display: flex;
		align-items: flex-start;
		padding: 2.5rem 1.5rem 4rem;
		@media (min-width: 1024px) {
			align-items: center;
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
