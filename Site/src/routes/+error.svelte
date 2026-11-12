<script lang="ts">
	// If an error happens in any +page or +layout file, this page will be rendered instead.

	import { page } from "$app/state"
	import Footer from "$components/Footer.svelte"
	import Head from "$components/Head.svelte"
	import Navbar from "$components/Navbar.svelte"

	const {
		data
	}: {
		data: import("./$types").LayoutData
	} = $props()

	const status = page.status
	// messages that only repeat the status, e.g. "Not Found"
	const generic = /^(not found|internal error|forbidden|unauthorized|bad request)$/i
	function title() {
		if (status === 401 || status === 403) return "You can't see this"
		if (status === 404) return "Page not found"
		if (status < 500) return "Something's not right"
		return "Something went wrong"
	}
</script>

<Head name={data.siteName} title="Error {status}" />

<Navbar {data} />

<main class="flex-1 flex flex-col">
	<div class="ctnr flex-1 flex flex-col justify-center py-20">
		<div class="max-w-120">
			<a href="https://http.cat/images/{status}.jpg" target="_blank" rel="noreferrer" class="eyebrow">
				Error {status}
			</a>
			<h1>{title()}</h1>
			{#if page.error?.message && !generic.test(page.error.message)}
				<p class="grey-text pt-3">{page.error.message}</p>
			{/if}
			<div class="flex flex-wrap gap-3 pt-6">
				<a href={data.user ? "/home" : "/"} class="btn btn-primary">Go to home</a>
				<button type="button" class="btn btn-tertiary" onclick={() => history.back()}>Go back</button>
			</div>
		</div>
	</div>
</main>

<Footer {data} />
