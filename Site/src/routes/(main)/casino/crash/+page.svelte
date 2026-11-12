<script lang="ts">
	import { onMount } from "svelte"
	import Head from "$components/Head.svelte"
	import { crashMultiplierAt, crashRate, crashTimeTo } from "$lib/casinoMath"
	import BetInput from "../BetInput.svelte"
	import { casinoApi, celebrate, money, settle, spend } from "../casino.svelte"
	import { sfx } from "../sfx.svelte"

	const { data } = $props()

	type State = {
		status: "active" | "won" | "lost"
		multiplier: number
		elapsed?: number
		crashPoint?: number
		payout?: number
		bet: number
		autoCashOut?: number
		balance?: number | null
	}

	let bet = $state(10)
	let auto: number | null = $state(null) // number inputs bind numbers (null when empty)
	let error = $state("")
	let busy = $state(false)

	// idle → running → (cashed →) crashed; "cashed" keeps the rocket flying to
	// its crash point after the player got out
	let phase: "idle" | "running" | "cashed" | "crashed" = $state("idle")
	let multiplier = $state(1)
	let roundBet = $state(0)
	let cashed: { multiplier: number; payout: number; time: number } | null = $state(null)
	let crashPoint: number | null = $state(null)
	let history: number[] = $state([])

	let time = 0 // ms into the round, as animated
	let speed = 1
	let canvas: HTMLCanvasElement | undefined = $state()
	let polling = false

	const live = $derived(phase === "running")

	function begin(elapsed: number, betAmount: number) {
		time = elapsed
		speed = 1
		roundBet = betAmount
		cashed = null
		crashPoint = null
		multiplier = crashMultiplierAt(elapsed)
		phase = "running"
	}

	async function start() {
		if (busy || live) return
		error = ""
		const autoValue = auto || undefined
		if (autoValue !== undefined && !(autoValue >= 1.01)) {
			error = "Auto cash out must be at least 1.01×"
			return
		}
		busy = true
		try {
			await casinoApi<State>("crash", { bet, autoCashOut: autoValue })
			spend(bet)
			sfx.click()
			begin(0, bet)
		} catch (e) {
			error = (e as Error).message
		}
		busy = false
	}

	async function cashOut() {
		if (!live || busy) return
		busy = true
		try {
			apply(await casinoApi<State>("crash/cashout", {}))
		} catch (e) {
			error = (e as Error).message
		}
		busy = false
	}

	// the server's verdict on the running round
	function apply(state: State) {
		if (phase !== "running") return
		if (state.status === "won") {
			crashPoint = state.crashPoint ?? null
			const at = state.multiplier
			cashed = { multiplier: at, payout: state.payout ?? 0, time: crashTimeTo(at) }
			multiplier = at
			time = Math.max(time, cashed.time)
			// fly on to the crash point, faster when it's far off
			const left = crashPoint ? crashTimeTo(crashPoint) - time : 0
			speed = Math.max(1, left / 2500)
			phase = "cashed"
			sfx.cashOut()
			celebrate(cashed.payout, at)
			settle(state.balance)
		} else if (state.status === "lost") {
			crashPoint = state.crashPoint ?? state.multiplier
			crash()
			settle(state.balance)
		}
	}

	function crash() {
		if (crashPoint) {
			time = crashTimeTo(crashPoint)
			multiplier = crashPoint
			history = [crashPoint, ...history].slice(0, 12)
		}
		phase = "crashed"
		sfx.boom()
	}

	async function poll() {
		if (polling || phase !== "running") return
		polling = true
		try {
			const state = await casinoApi<State | null>("crash")
			if (state && state.status !== "active") apply(state)
		} catch {}
		polling = false
	}

	onMount(() => {
		casinoApi<State | null>("crash")
			.then(state => {
				if (state?.status === "active") begin(state.elapsed ?? 0, state.bet)
			})
			.catch(() => {})
		const timer = setInterval(poll, 150)
		return () => clearInterval(timer)
	})

	// --- drawing ---

	let lastTick = 0

	function niceStep(range: number, lines: number) {
		const raw = range / lines
		const power = 10 ** Math.floor(Math.log10(raw))
		for (const m of [1, 2, 5, 10]) if (m * power >= raw) return m * power
		return 10 * power
	}

	$effect(() => {
		if (!canvas) return
		const el = canvas
		const ctx = el.getContext("2d") as CanvasRenderingContext2D
		let w = 0
		let h = 0
		const dpr = Math.min(window.devicePixelRatio || 1, 2)
		// the site's colours and type, read once
		const css = getComputedStyle(el)
		const token = (name: string) => css.getPropertyValue(name).trim()
		const colours = {
			line: token("--primary"),
			won: token("--success"),
			lost: token("--danger"),
			grid: token("--accent2"),
			label: token("--dim-text"),
			text: token("--light-text")
		}
		const font = token("--font-sans")
		const resize = () => {
			w = el.clientWidth
			h = el.clientHeight
			el.width = w * dpr
			el.height = h * dpr
		}
		resize()
		const observer = new ResizeObserver(resize)
		observer.observe(el)

		let raf = 0
		let last = performance.now()
		const draw = (now: number) => {
			const dt = Math.min(Math.max(now - last, 0), 100)
			last = now
			if (phase === "running" || phase === "cashed") {
				time += dt * speed
				const current = crashMultiplierAt(time)
				multiplier = current
				if (phase === "cashed" && crashPoint && time >= crashTimeTo(crashPoint)) crash()
				const step = Math.floor(Math.log(current) * 20)
				if (step !== lastTick && phase === "running") {
					lastTick = step
					sfx.tick(1 + Math.min(Math.log(current), 3) * 0.5)
				}
			}
			const shown = Math.max(crashMultiplierAt(time), 1)

			ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
			ctx.clearRect(0, 0, w, h)

			const pad = { l: 44, r: 24, t: 24, b: 28 }
			const xMax = Math.max(10_000, time * 1.15)
			const yMax = Math.max(2, shown * 1.2)
			const X = (t: number) => pad.l + (t / xMax) * (w - pad.l - pad.r)
			const Y = (m: number) => h - pad.b - ((m - 1) / (yMax - 1)) * (h - pad.t - pad.b)

			// axes
			ctx.font = `12px ${font}`
			ctx.fillStyle = colours.label
			ctx.strokeStyle = colours.grid
			ctx.lineWidth = 1
			const yStep = niceStep(yMax - 1, 4)
			for (let m = 1; m <= yMax; m += yStep) {
				const y = Y(m)
				ctx.beginPath()
				ctx.moveTo(pad.l, y)
				ctx.lineTo(w - pad.r, y)
				ctx.stroke()
				ctx.fillText(`${+m.toFixed(2)}×`, 4, y + 4)
			}
			const xStep = niceStep(xMax / 1000, 5)
			for (let s = xStep; s * 1000 <= xMax; s += xStep) ctx.fillText(`${+s.toFixed(1)}s`, X(s * 1000) - 8, h - 8)

			if (phase === "idle") {
				raf = requestAnimationFrame(draw)
				return
			}

			// the curve: orange while it climbs, green once cashed out, red when it crashes
			const colour = phase === "crashed" ? colours.lost : phase === "cashed" ? colours.won : colours.line
			const points = 90
			const tipX = X(time)
			const tipY = Y(shown)
			const path = (end: number) => {
				ctx.beginPath()
				for (let i = 0; i <= points; i++) {
					const t = (end * i) / points
					i ? ctx.lineTo(X(t), Y(Math.exp(crashRate * t))) : ctx.moveTo(X(t), Y(1))
				}
			}
			ctx.lineWidth = 2
			ctx.lineCap = "round"
			ctx.lineJoin = "round"
			path(time)
			ctx.strokeStyle = colour
			ctx.stroke()
			// the stretch the player rode stays green
			if (cashed && phase === "crashed") {
				path(cashed.time)
				ctx.strokeStyle = colours.won
				ctx.stroke()
			}

			// where the player cashed out
			if (cashed) {
				const x = X(cashed.time)
				const y = Y(cashed.multiplier)
				ctx.fillStyle = colours.won
				ctx.beginPath()
				ctx.arc(x, y, 4, 0, Math.PI * 2)
				ctx.fill()
				ctx.fillStyle = colours.text
				ctx.font = `500 13px ${font}`
				ctx.fillText(`+${data.currencySymbol}${money(cashed.payout)}`, x + 8, y + 18)
			}

			// the head of the curve
			ctx.fillStyle = colour
			ctx.beginPath()
			ctx.arc(tipX, tipY, 4, 0, Math.PI * 2)
			ctx.fill()

			raf = requestAnimationFrame(draw)
		}
		raf = requestAnimationFrame(draw)
		return () => {
			cancelAnimationFrame(raf)
			observer.disconnect()
		}
	})
</script>

<Head name={data.siteName} title="Crash" />

<div class="grid grid-cols-1 lg:grid-cols-[18rem_minmax(0,1fr)] gap-6 items-start">
	<div class="panel p-4 flex flex-col gap-4">
		<BetInput bind:bet disabled={live || busy} />
		<div class="flex flex-col gap-1">
			<label for="auto-cash-out" class="text-sm grey-text">Auto cash out (optional)</label>
			<div class="flex items-center gap-2">
				<input
					id="auto-cash-out"
					type="number"
					min="1.01"
					step="0.01"
					placeholder="2"
					bind:value={auto}
					disabled={live || busy}
					class="w-full" />
				<span class="grey-text">×</span>
			</div>
		</div>
		{#if live}
			<button type="button" class="btn btn-primary" disabled={busy} onclick={cashOut}>
				Cash out {data.currencySymbol}{money(Math.floor(roundBet * multiplier * 1e6))}
			</button>
		{:else}
			<button type="button" class="btn btn-primary" disabled={busy} onclick={start}>
				{phase === "idle" ? "Start a round" : "Start another round"}
			</button>
		{/if}
		{#if error}
			<p class="text-red-400 text-sm">{error}</p>
		{/if}
		{#if history.length}
			<div>
				<span class="text-sm grey-text">Your last rounds crashed at</span>
				<div class="flex flex-wrap gap-1 pt-2">
					{#each history as point, i (i + "-" + point + "-" + history.length)}
						<span class={["badge tnum", point >= 2 ? "badge-success" : "badge-danger"]}>{point.toFixed(2)}×</span>
					{/each}
				</div>
			</div>
		{/if}
	</div>

	<div class="flex flex-col">
		<div class="stage">
			<canvas bind:this={canvas} aria-label="The multiplier over time"></canvas>
			<div class="readout {phase}">
				{#if phase === "idle"}
					<span class="label">Place a bet and start a round</span>
				{:else}
					<b class="multiplier">{multiplier.toFixed(2)}×</b>
				{/if}
			</div>
		</div>

		<p class="result" aria-live="polite">
			{#if cashed && (phase === "cashed" || phase === "crashed")}
				<span class="won">Cashed out at {cashed.multiplier.toFixed(2)}×</span>: you won
				{data.currencySymbol}{money(cashed.payout)}.
			{:else if phase === "crashed" && crashPoint}
				<span class="lost">Crashed at {crashPoint.toFixed(2)}×</span>
			{/if}
		</p>
	</div>
</div>

<style>
	.stage {
		position: relative;
		height: clamp(16rem, 55vw, 26rem);
		overflow: hidden;
		border: 1px solid var(--accent2);
		border-radius: var(--rounding-lg);
		background: var(--darker);
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.readout {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		pointer-events: none;
		text-align: center;
		padding: 0 1rem;
	}
	.multiplier {
		font-size: clamp(2.5rem, 8vw, 3.75rem);
		font-weight: 500;
		line-height: 1;
		font-variant-numeric: tabular-nums;
		color: var(--light-text);
	}
	.cashed .multiplier {
		color: var(--success);
	}
	.crashed .multiplier {
		color: var(--danger);
	}
	.label {
		color: var(--grey-text);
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
</style>
