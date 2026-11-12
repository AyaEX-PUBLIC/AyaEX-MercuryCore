<script lang="ts">
	import { onMount } from "svelte"
	import Head from "$components/Head.svelte"
	import { minesMultiplier, minesTiles } from "$lib/casinoMath"
	import BetInput from "../BetInput.svelte"
	import CasinoIcon from "../CasinoIcon.svelte"
	import { casinoApi, celebrate, money, reducedMotion, settle, spend } from "../casino.svelte"
	import { sfx } from "../sfx.svelte"

	const { data } = $props()

	type State = {
		bet: number
		mineCount: number
		revealed: number[]
		multiplier: number
		next: number
		mines?: number[]
		status?: "active" | "won" | "lost"
		hit?: number
		payout?: number
		balance?: number | null
	}

	let bet = $state(10)
	let mineCount = $state(3)
	let round: State | null = $state(null)
	let busy = $state(false)
	let pending = $state(-1)
	let error = $state("")

	const active = $derived(round?.status === "active")
	const over = $derived(round?.status === "won" || round?.status === "lost")
	const revealedCount = $derived(round?.revealed.length ?? 0)

	onMount(async () => {
		try {
			const state = await casinoApi<State | null>("mines")
			if (state) round = { ...state, status: "active" }
		} catch {}
	})

	// order in which the hidden tiles are uncovered when the round ends
	const revealOrder = $derived.by(() => {
		const order = new Map<number, number>()
		if (!round?.mines) return order
		const hidden = Array.from({ length: minesTiles }, (_, i) => i).filter(i => !round?.revealed.includes(i))
		const from = round.hit ?? 12
		const distance = (i: number) => Math.hypot((i % 5) - (from % 5), Math.floor(i / 5) - Math.floor(from / 5))
		for (const [n, tile] of hidden.sort((a, b) => distance(a) - distance(b)).entries()) order.set(tile, n)
		return order
	})

	// the rest of the board turns over in a quick ripple from the last tile
	const delay = (i: number, state: string) =>
		state === "gem" || state === "boom" || reducedMotion() ? 0 : (revealOrder.get(i) ?? 0) * 20

	function tileState(i: number) {
		if (!round) return "covered"
		if (round.revealed.includes(i)) return "gem"
		if (round.mines) {
			if (i === round.hit) return "boom"
			return round.mines.includes(i) ? "mine" : "gem-dim"
		}
		return "covered"
	}

	async function start() {
		if (busy || active) return
		error = ""
		busy = true
		try {
			round = { ...(await casinoApi<State>("mines", { bet, mines: mineCount })), status: "active" }
			spend(bet)
			sfx.click()
		} catch (e) {
			error = (e as Error).message
		}
		busy = false
	}

	async function reveal(tile: number) {
		if (!active || busy || round?.revealed.includes(tile)) return
		busy = true
		pending = tile
		error = ""
		try {
			const res = await casinoApi<State>("mines/reveal", { tile })
			pending = -1
			round = res
			if (res.status === "lost") {
				sfx.boom()
				settle(res.balance)
			} else {
				sfx.gem(res.revealed.length - 1)
				if (res.status === "won") finish(res)
			}
		} catch (e) {
			error = (e as Error).message
		}
		pending = -1
		busy = false
	}

	async function cashOut() {
		if (!active || busy || !revealedCount) return
		busy = true
		error = ""
		try {
			finish(await casinoApi<State>("mines/cashout", {}))
		} catch (e) {
			error = (e as Error).message
		}
		busy = false
	}

	function finish(res: State) {
		round = res
		sfx.cashOut()
		celebrate(res.payout ?? 0, res.multiplier)
		settle(res.balance)
	}
</script>

<Head name={data.siteName} title="Mines" />

<div class="grid grid-cols-1 lg:grid-cols-[18rem_minmax(0,1fr)] gap-6 items-start">
	<div class="panel p-4 flex flex-col gap-4">
		<BetInput bind:bet disabled={active || busy} />
		<div class="flex flex-col gap-1">
			<label for="mine-count" class="text-sm grey-text">
				Mines: <b class="light-text tnum">{mineCount}</b>
			</label>
			<input id="mine-count" type="range" min="1" max="24" bind:value={mineCount} disabled={active || busy} />
			<span class="text-sm grey-text">The first gem pays {minesMultiplier(mineCount, 1)}×</span>
		</div>

		{#if active && round}
			<dl class="stats">
				<div>
					<dt>Multiplier</dt>
					<dd>{round.multiplier || 1}×</dd>
				</div>
				<div>
					<dt>Next gem</dt>
					<dd>{round.next}×</dd>
				</div>
			</dl>
			<button type="button" class="btn btn-primary" disabled={busy || !revealedCount} onclick={cashOut}>
				{#if revealedCount}
					Cash out {data.currencySymbol}{money(Math.floor(round.bet * round.multiplier * 1e6))}
				{:else}
					Pick a tile
				{/if}
			</button>
		{:else}
			<button type="button" class="btn btn-primary" disabled={busy} onclick={start}>
				{over ? "Play again" : "Start"}
			</button>
		{/if}

		{#if error}
			<p class="text-red-400 text-sm">{error}</p>
		{/if}
	</div>

	<div class="board-wrap">
		<div class="board" class:locked={!active}>
			{#each { length: minesTiles } as _, i}
				{@const state = tileState(i)}
				<button
					type="button"
					class="tile {state}"
					class:pending={pending === i}
					style="--delay: {delay(i, state)}ms"
					aria-label={state === "covered" ? `Tile ${i + 1}` : state.startsWith("gem") ? "Gem" : "Mine"}
					disabled={!active || state !== "covered"}
					onclick={() => reveal(i)}>
					{#if state.startsWith("gem")}
						<CasinoIcon name="gem" size="45%" />
					{:else if state !== "covered"}
						<CasinoIcon name="bomb" size="45%" />
					{/if}
				</button>
			{/each}
		</div>

		<p class="result" aria-live="polite">
			{#if over && round}
				{#if round.status === "won"}
					<span class="won">You cashed out {data.currencySymbol}{money(round.payout ?? 0)}</span>
					({round.multiplier}×)
				{:else}
					<span class="lost">You hit a mine</span>
					and lost {data.currencySymbol}{money(round.bet * 1e6)}
				{/if}
			{:else if active}
				{revealedCount
					? `${revealedCount} safe ${revealedCount === 1 ? "tile" : "tiles"} so far`
					: "Pick any tile"}
			{/if}
		</p>
	</div>
</div>

<style>
	.stats {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.5rem;
		margin: 0;
		& dt {
			font-size: 0.875rem;
			color: var(--grey-text);
		}
		& dd {
			margin: 0;
			font-size: 1.375rem;
			font-weight: 600;
			font-variant-numeric: tabular-nums;
		}
	}

	.board-wrap {
		max-width: 34rem;
		width: 100%;
		margin: 0 auto;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: clamp(0.375rem, 1.5vw, 0.625rem);
		padding: clamp(0.5rem, 2vw, 0.875rem);
		border: 1px solid var(--accent2);
		border-radius: var(--rounding-lg);
		background: var(--darker);
	}
	.tile {
		aspect-ratio: 1;
		display: grid;
		place-items: center;
		padding: 0;
		border: 1px solid var(--accent2);
		border-radius: var(--rounding);
		background: var(--accent);
		cursor: pointer;
		transition:
			background-color 0.15s var(--ease) var(--delay),
			border-color 0.15s var(--ease) var(--delay),
			opacity 0.15s var(--ease) var(--delay);
		&:disabled {
			cursor: default;
		}
		&.pending {
			border-color: var(--accent3);
			opacity: 0.7;
		}
		&.gem,
		&.gem-dim {
			color: var(--success);
			border-color: var(--success-line);
			background: color-mix(in srgb, var(--success) 12%, var(--darker));
		}
		&.mine,
		&.boom {
			color: var(--danger);
			border-color: var(--danger-line);
			background: color-mix(in srgb, var(--danger) 10%, var(--darker));
		}
		&.boom {
			border-color: var(--danger);
			background: color-mix(in srgb, var(--danger) 25%, var(--darker));
		}
		&.gem-dim,
		&.mine {
			opacity: 0.5;
		}
	}
	.board:not(.locked) .tile:not(:disabled):hover {
		border-color: var(--accent3);
		background: var(--accent2);
	}
	.result {
		min-height: 1.5rem;
		margin: 1rem 0 0;
		text-align: center;
		color: var(--grey-text);
		font-variant-numeric: tabular-nums;
		& .won {
			color: var(--success);
			font-weight: 600;
		}
		& .lost {
			color: var(--danger);
			font-weight: 600;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.tile {
			transition: none;
		}
	}
</style>
