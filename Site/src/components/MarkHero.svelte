<script lang="ts">
	// The mark as large as it fits on the right, and the page's words at the
	// bottom left (the landing and error pages, in a OneScreen)

	import type { Snippet } from "svelte"
	import Mark from "$components/Mark.svelte"

	const {
		dots = false,
		children
	}: {
		/** Only the mark's dots in colour, the rest faint */
		dots?: boolean
		children: Snippet
	} = $props()
</script>

<section class={["hero", { dots }]}>
	<div class="ctnr inner">
		<div class="mark">
			<Mark tight />
		</div>
		<div class="words">
			{@render children()}
		</div>
	</div>
</section>

<style>
	.hero {
		display: flex;
		flex: 1;
		min-height: 34rem;
		&.dots {
			--mark: var(--accent1);
			--mark-dots: var(--primary);
		}
	}

	.inner {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		width: 100%;
		padding-block: 2.5rem;
	}

	/* phones: above the words, as wide as the page */
	.mark {
		flex: 1;
		min-height: 0;
		padding-bottom: 2rem;
		& :global(svg) {
			max-height: 24rem;
			margin-block: auto;
		}
	}

	/* wider: behind the words, down the right side */
	@media (min-width: 640px) {
		.mark {
			position: absolute;
			inset: 3.5rem 2rem 3.25rem 30%;
			padding: 0;
			& :global(svg) {
				max-height: none;
			}
		}
		.words {
			position: relative;
		}
	}

	.words {
		animation: enter 0.5s var(--ease) both;
	}
	.mark {
		animation: appear 0.6s var(--ease) both;
	}

	@keyframes enter {
		from {
			opacity: 0;
			translate: 0 0.5rem;
		}
	}
	@keyframes appear {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.words,
		.mark {
			animation: none;
		}
	}
</style>
