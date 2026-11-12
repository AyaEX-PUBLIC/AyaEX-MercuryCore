<script lang="ts">
	import { MAX_BET, MIN_BET } from "$lib/casinoMath"
	import { wallet } from "./casino.svelte"

	let { bet = $bindable(), disabled = false }: { bet: number; disabled?: boolean } = $props()

	const id = $props.id()
	const clamp = (value: number) => Math.min(Math.max(Math.floor(value) || MIN_BET, MIN_BET), MAX_BET)
	const max = () => clamp(Math.min(MAX_BET, Math.floor((wallet.balance ?? 0) / 1e6)))
</script>

<div class="flex flex-col gap-1">
	<label for="{id}-bet" class="text-sm grey-text">Bet</label>
	<div class="flex gap-1">
		<input
			id="{id}-bet"
			type="number"
			min={MIN_BET}
			max={MAX_BET}
			step="1"
			bind:value={bet}
			onchange={() => (bet = clamp(bet))}
			{disabled}
			class="w-full min-w-0" />
		<div class="flex gap-1" role="group" aria-label="Change the bet">
			<button
				type="button"
				class="btn btn-sm btn-tertiary"
				aria-label="Halve the bet"
				{disabled}
				onclick={() => (bet = clamp(bet / 2))}>
				½
			</button>
			<button
				type="button"
				class="btn btn-sm btn-tertiary"
				aria-label="Double the bet"
				{disabled}
				onclick={() => (bet = clamp(bet * 2))}>
				2×
			</button>
			<button
				type="button"
				class="btn btn-sm btn-tertiary"
				aria-label="Bet as much as possible"
				{disabled}
				onclick={() => (bet = max())}>
				Max
			</button>
		</div>
	</div>
</div>
