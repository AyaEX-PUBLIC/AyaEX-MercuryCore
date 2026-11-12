<script lang="ts" module>
	// Lucide icons (lucide.dev, ISC licence), drawn in the text colour
	const icons = {
		bell: {
			paths: [
				"M10.268 21a2 2 0 0 0 3.464 0m-10.47-5.674A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"
			]
		},
		bomb: {
			paths: ["M14.35 4.65L16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95M22 2l-1.5 1.5"],
			circles: [[11, 13, 9]]
		},
		cherry: {
			paths: [
				"M2 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3c-2.5-2-5 .24-5 3m10 0a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3c-2.5-2-5 .24-5 3",
				"M7 14c3.22-2.91 4.29-8.75 5-12c1.66 2.38 4.94 9 5 12",
				"M22 9c-4.29 0-7.14-2.33-10-7c5.71 0 10 4.67 10 7"
			]
		},
		horse: {
			paths: [
				"M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zm11.5-2c1-2 2.5-5 2.5-9a7 7 0 0 0-7-7H6.635a1 1 0 0 0-.768 1.64L7 5l-2.32 5.802a2 2 0 0 0 .95 2.526l2.87 1.456M15 5l1.425-1.425M17 8l1.53-1.53m-8.817 5.715L7 18"
			]
		},
		citrus: {
			paths: [
				"M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z",
				"M19.65 15.66A8 8 0 0 1 8.35 4.34M14 10l-5.5 5.5",
				"M14 17.85V10H6.15"
			]
		},
		gem: {
			paths: [
				"M10.5 3L8 9l4 13l4-13l-2.5-6",
				"M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3zM2 9h20"
			]
		},
		grape: {
			paths: ["M22 5V2l-5.89 5.89"],
			circles: [
				[16.6, 15.89, 3],
				[8.11, 7.4, 3],
				[12.35, 11.65, 3],
				[13.91, 5.85, 3],
				[18.15, 10.09, 3],
				[6.56, 13.2, 3],
				[10.8, 17.44, 3],
				[5, 19, 3]
			]
		},
		star: {
			paths: [
				"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"
			]
		},
		"volume-on": {
			paths: [
				"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6m3.364 3.364a9 9 0 0 0 0-12.728"
			]
		},
		"volume-off": {
			paths: [
				"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM22 9l-6 6m0-6l6 6"
			]
		}
	} satisfies Record<string, { paths: string[]; circles?: number[][] }>

	export type CasinoIconName = keyof typeof icons
</script>

<script lang="ts">
	const {
		name,
		size = "1.5rem",
		label
	}: {
		name: CasinoIconName
		size?: string
		/** Read out by screen readers; without one the icon is decoration */
		label?: string
	} = $props()

	const icon = $derived(icons[name] as { paths: string[]; circles?: number[][] })
</script>

<svg
	viewBox="0 0 24 24"
	width={size}
	height={size}
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	role={label ? "img" : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : "true"}>
	{#each icon.paths as d}
		<path {d} />
	{/each}
	{#each icon.circles ?? [] as [cx, cy, r]}
		<circle {cx} {cy} {r} />
	{/each}
</svg>
