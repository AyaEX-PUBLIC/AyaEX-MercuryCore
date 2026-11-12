<script lang="ts">
	import Head from "$components/Head.svelte"
	import { crashTimeTo, minesTiles, plinkoRows, plinkoTables, slotSymbols } from "$lib/casinoMath"

	const { data } = $props()

	const topSlot = Math.max(...slotSymbols.map(s => s.pays))
	const topPlinko = Math.max(...plinkoTables.high)
	const doubleAfter = Math.round(crashTimeTo(2) / 1000)

	const games = [
		{
			name: "Slots",
			href: "/casino/slots",
			text: `Three reels and one payline. Three sevens pay ${topSlot}× the bet.`
		},
		{
			name: "Mines",
			href: "/casino/mines",
			text: `A 5 by 5 board with 1 to ${minesTiles - 1} mines. Cash out after any safe tile.`
		},
		{
			name: "Crash",
			href: "/casino/crash",
			text: `The multiplier reaches 2× after about ${doubleAfter} seconds, then keeps climbing until it crashes.`
		},
		{
			name: "Horse plinko",
			href: "/casino/plinko",
			text: `A horse drops through ${plinkoRows} rows of pegs. Up to ${topPlinko}× on high risk.`
		}
	]

	// the small pictures: plinko's peg rows, and crash's curve
	const pegRows = [3, 4, 5, 6]
	const curve = Array.from({ length: 21 }, (_, i) => {
		const t = i / 20
		return `${12 + t * 136},${70 - (Math.exp(t * 2.2) - 1) / (Math.exp(2.2) - 1) * 56}`
	}).join(" ")
</script>

<Head name={data.siteName} title="Casino" />

<div class="lobby">
	{#each games as game, i}
		<a href={game.href} class="game">
			<svg class="picture" viewBox="0 0 160 80" aria-hidden="true">
				{#if i === 0}
					{#each [0, 1, 2] as reel}
						<rect class="cell" x={22 + reel * 40} y="10" width="36" height="60" rx="4" />
						<text class="seven" x={40 + reel * 40} y="49" text-anchor="middle">7</text>
					{/each}
					<line class="line" x1="16" x2="144" y1="40" y2="40" />
				{:else if i === 1}
					{#each { length: 5 } as _, row}
						{#each { length: 5 } as _, col}
							{@const gem = (row === 1 && col === 3) || (row === 3 && col === 1)}
							<rect
								class={gem ? "cell gem" : "cell"}
								x={45 + col * 14}
								y={5 + row * 14}
								width="12"
								height="12"
								rx="2" />
						{/each}
					{/each}
				{:else if i === 2}
					{#each [24, 47, 70] as y}
						<line class="grid" x1="12" x2="148" y1={y} y2={y} />
					{/each}
					<polyline class="curve" points={curve} />
					<circle class="tip" cx="148" cy="14" r="3" />
				{:else}
					{#each pegRows as count, row}
						{#each { length: count } as _, j}
							<circle class="peg" cx={80 + (j - (count - 1) / 2) * 14} cy={10 + row * 12} r="2" />
						{/each}
					{/each}
					{#each { length: 7 } as _, slot}
						<rect class={slot === 0 || slot === 6 ? "bucket top" : "bucket"} x={33 + slot * 13.5} y="60" width="12" height="10" rx="2" />
					{/each}
				{/if}
			</svg>
			<h2>{game.name}</h2>
			<p>{game.text}</p>
		</a>
	{/each}
</div>

<style>
	.lobby {
		display: grid;
		gap: 0.75rem;
		@media (min-width: 640px) {
			grid-template-columns: 1fr 1fr;
		}
	}
	.game {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		padding: 1.25rem;
		border: 1px solid var(--accent2);
		border-radius: var(--rounding-lg);
		background: var(--darker);
		color: var(--light-text);
		transition:
			border-color 0.15s var(--ease),
			translate 0.15s var(--ease);
		&:hover {
			border-color: var(--accent3);
		}
		@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
			&:hover {
				translate: 0 -2px;
			}
		}
		& h2 {
			font-size: 1.25rem;
			padding-top: 0.75rem;
		}
		& p {
			margin: 0;
			font-size: 0.9375rem;
			color: var(--grey-text);
		}
	}
	.picture {
		width: 100%;
		height: auto;
		max-height: 7rem;
		border-radius: var(--rounding);
		background: var(--background);
	}
	.cell {
		fill: var(--accent);
		stroke: var(--accent3);
		stroke-width: 1;
	}
	.cell.gem {
		fill: color-mix(in srgb, var(--success) 35%, var(--accent));
		stroke: var(--success);
	}
	.seven {
		font-size: 28px;
		font-weight: 600;
		fill: var(--primary-text);
	}
	.line {
		stroke: var(--primary);
		stroke-width: 1.5;
	}
	.grid {
		stroke: var(--accent2);
		stroke-width: 1;
	}
	.curve {
		fill: none;
		stroke: var(--primary);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.tip {
		fill: var(--primary-text);
	}
	.peg {
		fill: var(--grey-text);
	}
	.bucket {
		fill: var(--accent2);
	}
	.bucket.top {
		fill: var(--primary);
	}
</style>
