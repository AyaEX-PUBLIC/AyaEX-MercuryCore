<script lang="ts">
	import { page } from "$app/state"
	import { celebration, money } from "./casino.svelte"
	import { sfx } from "./sfx.svelte"

	// The result panel for big wins (10× the bet and up, see winTier). It stays
	// until it's dismissed, and keeps its keys from reaching the game below.

	const titles = { big: "Big win", mega: "Mega win", jackpot: "Jackpot" }

	const win = $derived(celebration.current)
	let dialog: HTMLDialogElement | undefined = $state()

	$effect(() => {
		if (!win || !dialog) return
		sfx.fanfare(win.tier)
		if (!dialog.open) dialog.showModal() // focuses Continue
	})

	// Space spins the slots: Space, Enter and Escape only close this panel
	function onkeydown(e: KeyboardEvent) {
		if (e.key === " " || e.key === "Enter" || e.key === "Escape") e.stopPropagation()
	}
</script>

<dialog
	bind:this={dialog}
	class="big-win"
	aria-labelledby="big-win-title"
	onclose={() => (celebration.current = null)}
	{onkeydown}>
	{#if win}
		<h2 id="big-win-title">{titles[win.tier]}</h2>
		<p class="amount">{page.data.currencySymbol}{money(win.amount)}</p>
		<p class="grey-text">{win.multiplier.toLocaleString("en-US")}× the bet</p>
		<button type="button" class="btn btn-primary w-full" onclick={() => dialog?.close()}>Continue</button>
	{/if}
</dialog>

<style>
	.big-win {
		width: min(22rem, calc(100vw - 2rem));
		padding: 1.75rem 1.5rem 1.5rem;
		border: 1px solid var(--accent2);
		border-radius: var(--rounding-lg);
		background: var(--background);
		color: var(--light-text);
		text-align: center;
		&::backdrop {
			background: rgb(0 0 0 / 0.6);
		}
		&[open] {
			animation: enter 0.15s var(--ease);
		}
		& h2 {
			font-size: 1.25rem;
		}
		& p {
			margin: 0;
		}
		& .amount {
			padding-top: 0.75rem;
			font-size: 2.25rem;
			font-weight: 600;
			line-height: 1.2;
			font-variant-numeric: tabular-nums;
			color: var(--success);
		}
		& button {
			margin-top: 1.5rem;
		}
	}
	@keyframes enter {
		from {
			opacity: 0;
			scale: 0.97;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.big-win[open] {
			animation: none;
		}
	}
</style>
