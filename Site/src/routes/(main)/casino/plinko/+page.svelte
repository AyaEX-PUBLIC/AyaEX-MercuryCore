<script lang="ts">
	import Head from "$components/Head.svelte"
	import { type PlinkoRisk, plinkoRows, plinkoTables } from "$lib/casinoMath"
	import BetInput from "../BetInput.svelte"
	import CasinoIcon from "../CasinoIcon.svelte"
	import { casinoApi, celebrate, money, reducedMotion, settle, spend } from "../casino.svelte"
	import { sfx } from "../sfx.svelte"

	const { data } = $props()

	type Result = { path: number[]; slot: number; multiplier: number; payout: number; balance: number | null }
	type Horse = { id: number; x: number; y: number; dir: number }

	let bet = $state(10)
	let risk: PlinkoRisk = $state("medium")
	let error = $state("")
	let horses: Horse[] = $state([])
	let recent: { id: number; multiplier: number; slot: number }[] = $state([])
	let landing = $state<number[]>([]) // bucket bounce counters
	let sending = $state(false)

	const table = $derived(plinkoTables[risk])
	const risks: PlinkoRisk[] = ["low", "medium", "high"]

	// board geometry (SVG units)
	const gap = 40
	const rowH = 30
	const top = 56
	const width = (plinkoRows + 3) * gap
	const cx = width / 2
	const bucketY = top + plinkoRows * rowH + 6
	const height = bucketY + 44
	const pegs = Array.from({ length: plinkoRows }, (_, r) =>
		Array.from({ length: r + 3 }, (_, j) => ({ x: cx + (j - (r + 2) / 2) * gap, y: top + r * rowH }))
	)
	const bucketX = (slot: number) => cx + (slot - plinkoRows / 2) * gap

	// buckets go from neutral (loses) to the accent (pays the most)
	function bucketTier(multiplier: number) {
		if (multiplier >= 20) return 4
		if (multiplier >= 5) return 3
		if (multiplier >= 1.5) return 2
		if (multiplier >= 1) return 1
		return 0
	}

	const pegEls: SVGCircleElement[][] = pegs.map(() => [])
	function hitPeg(r: number, j: number) {
		const el = pegEls[r]?.[j]
		if (!el) return
		el.classList.remove("hit")
		void el.getBoundingClientRect()
		el.classList.add("hit")
	}

	let nextId = 0
	const ease = (t: number) => t * t

	function gallop(res: Result) {
		const id = nextId++
		const hop = 16
		const points: [number, number][] = [[cx, top - 50]]
		let k = 0
		for (let r = 0; r < plinkoRows; r++) {
			points.push([cx + (k - r / 2) * gap, top + r * rowH - 14])
			k += res.path[r]
		}
		points.push([bucketX(res.slot), bucketY + 6])
		const horse: Horse = { id, x: cx, y: top - 50, dir: 1 }
		horses.push(horse)

		const segment = reducedMotion() ? 60 : 150
		const total = segment * (points.length - 1)
		const start = performance.now()
		let reached = 0
		return new Promise<void>(resolve => {
			const step = (now: number) => {
				const elapsed = Math.max(now - start, 0) // frame times can precede `start`
				const i = Math.min(Math.floor(elapsed / segment), points.length - 2)
				const t = Math.min((elapsed - i * segment) / segment, 1)
				const [x0, y0] = points[i]
				const [x1, y1] = points[i + 1]
				const h = horses.find(h => h.id === id)
				if (h) {
					h.x = x0 + (x1 - x0) * t
					// the first drop falls straight in; later hops arc off each peg
					h.y = i === 0 ? y0 + (y1 - y0) * ease(t) : y0 + (y1 - y0) * t - hop * 4 * t * (1 - t)
					if (x1 !== x0) h.dir = x1 > x0 ? -1 : 1 // the icon faces left
				}
				// landing on each peg row in turn
				const arrived = Math.min(Math.floor(elapsed / segment), plinkoRows)
				while (reached < arrived) {
					const r = reached++
					const right = res.path.slice(0, r).reduce((a, b) => a + b, 0)
					hitPeg(r, right + 1)
					sfx.tick(0.9 + r * 0.06)
				}
				if (elapsed < total) requestAnimationFrame(step)
				else {
					horses = horses.filter(h => h.id !== id)
					resolve()
				}
			}
			requestAnimationFrame(step)
		})
	}

	async function drop() {
		if (sending) return
		error = ""
		sending = true
		let res: Result
		try {
			res = await casinoApi<Result>("plinko", { bet, risk })
		} catch (e) {
			error = (e as Error).message
			sending = false
			return
		}
		sending = false
		spend(bet)
		sfx.click()
		await gallop(res)

		landing[res.slot] = (landing[res.slot] ?? 0) + 1
		recent = [{ id: nextId++, multiplier: res.multiplier, slot: res.slot }, ...recent].slice(0, 10)
		if (res.multiplier >= 1) sfx.win()
		else sfx.lose()
		celebrate(res.payout, res.multiplier)
		settle(res.balance, res.payout)
	}
</script>

<Head name={data.siteName} title="Horse plinko" />

<div class="grid grid-cols-1 lg:grid-cols-[18rem_minmax(0,1fr)] gap-6 items-start">
	<div class="panel p-4 flex flex-col gap-4">
		<BetInput bind:bet />
		<div class="flex flex-col gap-1">
			<span id="risk-label" class="text-sm grey-text">Risk</span>
			<div class="flex gap-1" role="group" aria-labelledby="risk-label">
				{#each risks as level}
					<button
						type="button"
						class="btn btn-sm grow capitalize {risk === level ? 'btn-secondary' : 'btn-tertiary'}"
						aria-pressed={risk === level}
						disabled={horses.length > 0}
						onclick={() => (risk = level)}>
						{level}
					</button>
				{/each}
			</div>
		</div>
		<button type="button" class="btn btn-primary" disabled={sending} onclick={drop}>Drop a horse</button>
		<p class="grey-text text-sm">
			You can drop several at once. The risk can be changed once every horse has landed.
		</p>
		{#if error}
			<p class="text-red-400 text-sm">{error}</p>
		{/if}
		<div aria-live="polite">
			{#if recent.length}
				<span class="text-sm grey-text">Your last horses landed on</span>
				<div class="flex flex-wrap gap-1 pt-2">
					{#each recent as r (r.id)}
						<span class={["badge tnum", { "badge-success": r.multiplier >= 1 }]}>{r.multiplier}×</span>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<div class="board">
		<svg viewBox="0 0 {width} {height}" role="img" aria-label="Plinko board, {risk} risk">
			{#each pegs as row, r}
				{#each row as peg, j}
					<circle bind:this={pegEls[r][j]} class="peg" cx={peg.x} cy={peg.y} r="3.5" />
				{/each}
			{/each}

			{#each table as multiplier, slot}
				{#key landing[slot]}
					<g class="bucket tier-{bucketTier(multiplier)}" class:landed={landing[slot]}>
						<rect x={bucketX(slot) - gap / 2 + 2} y={bucketY} width={gap - 4} height="30" rx="5" />
						<text x={bucketX(slot)} y={bucketY + 19.5} text-anchor="middle">{multiplier}×</text>
					</g>
				{/key}
			{/each}

			{#each horses as horse (horse.id)}
				<g class="horse" transform="translate({horse.x} {horse.y}) scale({horse.dir} 1) translate(-12 -12)">
					<CasinoIcon name="horse" size="24" />
				</g>
			{/each}
		</svg>
	</div>
</div>

<style>
	.board {
		padding: 0.75rem;
		border: 1px solid var(--accent2);
		border-radius: var(--rounding-lg);
		background: var(--darker);
	}
	svg {
		width: 100%;
		max-height: calc(100vh - 13rem);
		height: auto;
		display: block;
		overflow: visible;
	}
	.peg {
		fill: var(--accent3);
	}
	.peg:global(.hit) {
		animation: peg 0.3s ease-out;
	}
	.bucket {
		& rect {
			fill: var(--accent2);
			stroke: transparent;
			stroke-width: 2;
		}
		& text {
			font-size: 12px;
			font-weight: 600;
			fill: var(--light-text);
		}
		&.tier-0 text {
			fill: var(--grey-text);
		}
		&.tier-1 rect {
			fill: color-mix(in srgb, var(--primary) 25%, var(--accent2));
		}
		&.tier-2 rect {
			fill: color-mix(in srgb, var(--primary) 45%, var(--accent2));
		}
		&.tier-3 rect {
			fill: color-mix(in srgb, var(--primary) 70%, var(--accent2));
		}
		&.tier-4 rect {
			fill: var(--primary);
		}
		&.landed rect {
			animation: landed 0.6s ease-out;
		}
	}
	.horse {
		color: var(--primary-text);
	}
	@keyframes peg {
		from {
			fill: var(--primary-text);
		}
	}
	@keyframes landed {
		from {
			stroke: var(--light-text);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.peg:global(.hit),
		.bucket.landed rect {
			animation: none;
		}
	}
</style>
