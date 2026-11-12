<script lang="ts">
	import { tick } from "svelte"
	import Head from "$components/Head.svelte"
	import { oneCherry, type SlotSymbol, slotSymbols, twoCherries } from "$lib/casinoMath"
	import BetInput from "../BetInput.svelte"
	import CasinoIcon, { type CasinoIconName } from "../CasinoIcon.svelte"
	import { casinoApi, celebrate, money, reducedMotion, settle, sleep, spend } from "../casino.svelte"
	import { sfx } from "../sfx.svelte"

	const { data } = $props()

	type Result = { reels: SlotSymbol[][]; multiplier: number; payout: number; balance: number | null }

	// how each symbol is drawn (the seven is a "7"), and named in the paytable
	const symbols: Record<SlotSymbol, { icon?: CasinoIconName; name: string; plural: string }> = {
		seven: { name: "Seven", plural: "sevens" },
		diamond: { icon: "gem", name: "Gem", plural: "gems" },
		star: { icon: "star", name: "Star", plural: "stars" },
		grape: { icon: "grape", name: "Grapes", plural: "grapes" },
		bell: { icon: "bell", name: "Bell", plural: "bells" },
		lemon: { icon: "citrus", name: "Lemon", plural: "lemons" },
		cherry: { icon: "cherry", name: "Cherry", plural: "cherries" }
	}
	const ids = slotSymbols.map(s => s.id)
	const randomSymbol = () => ids[Math.floor(Math.random() * ids.length)]
	const randomColumn = () => [randomSymbol(), randomSymbol(), randomSymbol()]

	let bet = $state(10)
	let spinning = $state(false)
	let error = $state("")
	// each reel's strip of symbols; the visible window shows 3 of them
	let strips: SlotSymbol[][] = $state([randomColumn(), randomColumn(), randomColumn()])
	const stripEls: HTMLElement[] = []
	let stopped = $state([true, true, true])
	let anticipation = $state(false)
	let winCells = $state([false, false, false])
	let result: { payout: number; multiplier: number } | null = $state(null)
	let lost = $state(false)

	async function spinReel(i: number, final: SlotSymbol[], fillers: number, duration: number) {
		const el = stripEls[i]
		const cell = (el.firstElementChild as HTMLElement).offsetHeight
		strips[i] = [...strips[i], ...Array.from({ length: fillers }, randomSymbol), ...final]
		await tick()
		const distance = (strips[i].length - 3) * cell
		stopped[i] = false
		const animation = el.animate([{ transform: "translateY(0)" }, { transform: `translateY(${-distance}px)` }], {
			duration: reducedMotion() ? 1 : duration,
			easing: "cubic-bezier(0.3, 0.6, 0.2, 1)",
			fill: "forwards"
		})
		await animation.finished
		strips[i] = final
		await tick()
		animation.cancel()
		stopped[i] = true
		sfx.reelStop()
	}

	async function spin() {
		if (spinning) return
		error = ""
		result = null
		lost = false
		winCells = [false, false, false]
		spinning = true
		sfx.click()
		let res: Result
		try {
			res = await casinoApi<Result>("slots", { bet })
		} catch (e) {
			error = (e as Error).message
			spinning = false
			return
		}
		spend(bet)

		const line = res.reels.map(r => r[1])
		// the last reel spins longer when the first two already match
		const tease = line[0] === line[1]
		const reels = [0, 1, 2].map(i =>
			spinReel(i, res.reels[i], 14 + i * 8 + (i === 2 && tease ? 16 : 0), 1000 + i * 450 + (i === 2 && tease ? 1500 : 0))
		)
		if (tease) {
			await reels[1]
			anticipation = true
		}
		await Promise.all(reels)
		anticipation = false

		if (res.multiplier > 0) {
			const three = line[0] === line[1] && line[1] === line[2]
			winCells = line.map(s => three || s === "cherry")
			result = { payout: res.payout, multiplier: res.multiplier }
			sfx.win()
			if (celebrate(res.payout, res.multiplier)) await sleep(400)
		} else {
			lost = true
			sfx.lose()
		}
		settle(res.balance)
		spinning = false
	}

	function onkeydown(e: KeyboardEvent) {
		if (e.code === "Space" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLButtonElement)) {
			e.preventDefault()
			spin()
		}
	}
</script>

<svelte:window {onkeydown} />

<Head name={data.siteName} title="Slots" />

{#snippet symbol(id: SlotSymbol, size: string)}
	<span class="symbol {id}">
		{#if symbols[id].icon}
			<CasinoIcon name={symbols[id].icon} {size} />
		{:else}
			7
		{/if}
	</span>
{/snippet}

<div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_18rem] gap-6 items-start">
	<div class="machine">
		<div class="window">
			{#each strips as strip, i}
				<div class="reel" class:waiting={anticipation && i === 2}>
					<div class="strip" bind:this={stripEls[i]}>
						{#each strip as id, j}
							<div
								class="cell"
								class:win={stopped[i] && j === 1 && winCells[i]}
								class:dim={!!result && stopped[i] && j !== 1}>
								{@render symbol(id, "calc(var(--cell) * 0.5)")}
							</div>
						{/each}
					</div>
				</div>
			{/each}
			<div class="payline" aria-hidden="true"></div>
		</div>

		<p class="status" aria-live="polite">
			{#if result}
				{#if result.multiplier < 1}
					You got {data.currencySymbol}{money(result.payout)} back ({result.multiplier}×)
				{:else}
					<span class="won">You won {data.currencySymbol}{money(result.payout)}</span>
					({result.multiplier}×)
				{/if}
			{:else if lost}
				No win
			{:else if spinning}
				Spinning…
			{:else}
				Press Spin, or the space bar.
			{/if}
		</p>

		<div class="controls">
			<div class="grow min-w-0"><BetInput bind:bet disabled={spinning} /></div>
			<button type="button" class="btn btn-primary spin" disabled={spinning} onclick={spin}>Spin</button>
		</div>
		{#if error}
			<p class="text-red-400 pt-3 text-center">{error}</p>
		{/if}
	</div>

	<section class="panel">
		<h2 class="panel-head">Paytable</h2>
		<table class="w-full">
			<thead>
				<tr>
					<th>On the line</th>
					<th class="text-right">Pays</th>
				</tr>
			</thead>
			<tbody>
				{#each slotSymbols as s}
					<tr>
						<td>
							<span class="line-symbols">
								{@render symbol(s.id, "1.125rem")}
								Three {symbols[s.id].plural}
							</span>
						</td>
						<td class="text-right tnum">{s.pays}×</td>
					</tr>
				{/each}
				<tr>
					<td>
						<span class="line-symbols">{@render symbol("cherry", "1.125rem")} Two cherries</span>
					</td>
					<td class="text-right tnum">{twoCherries}×</td>
				</tr>
				<tr>
					<td>
						<span class="line-symbols">{@render symbol("cherry", "1.125rem")} One cherry</span>
					</td>
					<td class="text-right tnum">{oneCherry}×</td>
				</tr>
			</tbody>
		</table>
		<p class="grey-text text-sm px-4 py-3">Pays on the middle line, as a multiple of the bet.</p>
	</section>
</div>

<style>
	.machine {
		--cell: clamp(4.5rem, 22vw, 7rem);
		padding: clamp(0.75rem, 3vw, 1.25rem);
		border: 1px solid var(--accent2);
		border-radius: var(--rounding-lg);
		background: var(--darker);
	}
	.window {
		position: relative;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.5rem;
	}
	.reel {
		height: calc(var(--cell) * 3);
		overflow: hidden;
		border: 1px solid var(--accent2);
		border-radius: var(--rounding);
		background: var(--background);
		transition: border-color 0.15s;
		&.waiting {
			border-color: var(--primary);
		}
	}
	.cell {
		height: var(--cell);
		display: grid;
		place-items: center;
		transition: opacity 0.15s;
		&.dim {
			opacity: 0.35;
		}
		&.win {
			background: color-mix(in srgb, var(--success) 12%, transparent);
		}
	}
	.symbol {
		display: inline-grid;
		place-items: center;
		line-height: 1;
		&.seven {
			font-size: calc(var(--cell) * 0.5);
			font-weight: 600;
			color: var(--primary-text);
		}
		&.diamond {
			color: #38bdf8;
		}
		&.star {
			color: #facc15;
		}
		&.grape {
			color: #4ade80;
		}
		&.bell {
			color: #f59e0b;
		}
		&.lemon {
			color: #fde047;
		}
		&.cherry {
			color: #f87171;
		}
	}
	.payline {
		position: absolute;
		left: 0;
		right: 0;
		top: 50%;
		height: 1px;
		background: var(--primary-line);
		pointer-events: none;
	}
	.status {
		min-height: 1.5rem;
		margin: 1rem 0;
		text-align: center;
		color: var(--grey-text);
		font-variant-numeric: tabular-nums;
		& .won {
			color: var(--success);
			font-weight: 600;
		}
	}
	.controls {
		display: flex;
		align-items: flex-end;
		gap: 0.75rem;
	}
	.spin {
		flex-shrink: 0;
		min-width: 6rem;
	}
	.line-symbols {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		--cell: 2.25rem;
	}
</style>
