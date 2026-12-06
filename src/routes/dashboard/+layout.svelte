<script lang="ts">
	import Sidebar from '#lib/components/Sidebar.svelte';
	import Topbar from '#lib/components/Topbar.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let sidebarOpen = $state(false);
</script>

<svelte:head>
	<title>Bookar — Fleet Dashboard</title>
</svelte:head>

<div class="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
	<Sidebar open={sidebarOpen} onclose={() => (sidebarOpen = false)} />
	<div class="flex min-h-screen min-w-0 flex-col">
		<Topbar onmenu={() => (sidebarOpen = true)} />
		<main class="flex-1 p-4 sm:p-6 lg:p-8">
			{@render children()}
		</main>
	</div>
</div>
