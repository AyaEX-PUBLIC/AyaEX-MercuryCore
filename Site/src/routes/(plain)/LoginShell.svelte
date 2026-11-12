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

	// the landing page's picture (static/landing)
	const shot = (format: string) =>
		[768, 1280, 1920].map(w => `/landing/doomspire-${w}.${format} ${w}w`).join(", ")
	const sizes = "(min-width: 1024px) 50vw, 100vw"
</script>

<div class="page">
	<div class="shell">
		<section class="art">
			<picture class="shot">
				<source type="image/avif" srcset={shot("avif")} {sizes} />
				<source type="image/webp" srcset={shot("webp")} {sizes} />
				<img src="/landing/doomspire-1280.webp" alt="" width="1920" height="1035" />
			</picture>
			<div class="relative flex flex-col h-full p-5 lg:p-8">
				<a href="/" class="brand">
					<img src="/assets/icon" alt="" width="24" height="24" class="size-6" />
					{name}
				</a>
				{#if tagline || descriptions.length}
					<div class="mt-auto pt-16 <lg:hidden">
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
				{/if}
			</div>
		</section>

		<section class="form">
			<div class="w-full max-w-100 mx-auto">
				{@render children?.()}
			</div>
		</section>
	</div>

	<Footer data={page.data as import("../$types").LayoutData} />
</div>

<style>
	/* the two columns fill the screen above the footer */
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
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			min-height: calc(100dvh - 4rem);
		}
	}

	/* the picture, inset in a rounded frame */
	.art {
		position: relative;
		@media (max-width: 1023.9px) {
			height: 11rem;
		}
	}
	.shot {
		position: absolute;
		inset: 0.75rem;
		overflow: hidden;
		border: 1px solid var(--accent2);
		border-radius: var(--rounding-lg);
		background: var(--darker);
		@media (min-width: 1024px) {
			inset: 1rem 0 1rem 1rem;
		}
		& img {
			width: 100%;
			height: 100%;
			object-fit: cover;
		}
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		align-self: flex-start;
		padding: 0.375rem 0.75rem 0.375rem 0.5rem;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: var(--light-text);
		background: var(--background);
		border-radius: var(--rounding);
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
		padding: 2rem 1.5rem 4rem;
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
