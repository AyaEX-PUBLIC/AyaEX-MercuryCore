<script lang="ts">
	import { onMount } from "svelte"
	import { afterNavigate, invalidateAll } from "$app/navigation"
	import { page } from "$app/state"
	import BigWin from "./BigWin.svelte"
	import CasinoIcon from "./CasinoIcon.svelte"
	import { money, wallet } from "./casino.svelte"
	import { loadSound, sound, toggleSound } from "./sfx.svelte"

	let { children } = $props()

	const games = [
		["Lobby", "/casino"],
		["Slots", "/casino/slots"],
		["Mines", "/casino/mines"],
		["Crash", "/casino/crash"],
		["Horse plinko", "/casino/plinko"],
	]

	// the server's balance whenever the page data is refreshed (after each
	// result, see settle()), unless a bet is still being animated
	$effect(() => {
		const balance = page.data.balance
		if (!wallet.busy && balance !== null && balance !== undefined) wallet.balance = balance
	})
	onMount(loadSound)
	// results still animating on the page that was left won't settle
	afterNavigate(() => {
		if (!wallet.busy) return
		wallet.busy = 0
		invalidateAll()
	})

	const balance = $derived(wallet.balance ?? page.data.balance)
</script>

<div class="ctnr">
	<div class="page-head">
		<div>
			<div class="eyebrow">Play</div>
			<h1>Casino</h1>
			<p>Four small games played with {page.data.siteName} currency.</p>
		</div>
		<div class="flex items-center gap-3">
			{#if balance !== null && balance !== undefined}
				<div class="wallet">
					<span class="eyebrow">Balance</span>
					<span class="amount">{page.data.currencySymbol}{money(balance)}</span>
				</div>
			{/if}
			<button
				type="button"
				class="btn btn-tertiary mute"
				aria-pressed={!sound.on}
				title={sound.on ? "Mute sounds" : "Sounds are muted"}
				onclick={toggleSound}>
				<CasinoIcon name={sound.on ? "volume-on" : "volume-off"} size="1.25rem" />
				<span class="sr-only">Mute sounds</span>
			</button>
		</div>
	</div>

	<nav class="games" aria-label="Casino games">
		{#each games as [name, href]}
			<a {href} aria-current={page.url.pathname === href ? "page" : undefined}>{name}</a>
		{/each}
	</nav>

	{@render children()}

	<p class="grey-text text-sm pt-10 text-center">
		Every game returns about 93% of what's bet over time, and the server decides every outcome. Play for fun:
		{page.data.siteName} currency has no real-world value.
	</p>
</div>

<BigWin />

<style>
	.wallet {
		display: flex;
		flex-direction: column;
		& .amount {
			font-size: 1.125rem;
			font-weight: 600;
			font-variant-numeric: tabular-nums;
			color: var(--light-text);
		}
	}
	.mute {
		padding: 0.5rem;
	}
	.games {
		display: flex;
		margin-bottom: 1.5rem;
		overflow-x: auto;
		scrollbar-width: none;
		box-shadow: inset 0 -1px 0 var(--accent2);
		& a {
			position: relative;
			flex-shrink: 0;
			padding: 0.625rem 0.875rem;
			font-size: 0.9375rem;
			white-space: nowrap;
			color: var(--grey-text);
			transition: color 0.15s;
			@media (max-width: 480px) {
				padding-inline: 0.5rem;
			}
			&:hover {
				color: var(--light-text);
			}
			&[aria-current="page"] {
				color: var(--light-text);
				&::after {
					content: "";
					position: absolute;
					left: 0;
					right: 0;
					bottom: 0;
					height: 2px;
					background: var(--primary);
				}
			}
		}
	}
</style>
