<script lang="ts">
	// The navbar (with any banners) and the page's content fill the first
	// screen, and the footer's line ends it (signed-out and error pages)

	import type { Snippet } from "svelte"
	import Footer from "$components/Footer.svelte"
	import Navbar from "$components/Navbar.svelte"

	const {
		data,
		children
	}: {
		data: import("../routes/$types").LayoutData
		children?: Snippet
	} = $props()
</script>

<div class="screen">
	<Navbar {data} />
	{@render children?.()}
</div>

<Footer {data} />

<style>
	.screen {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
		& + :global(footer) {
			margin-top: 0;
		}
	}
</style>
