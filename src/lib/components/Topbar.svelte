<script lang="ts">
	import { page } from '$app/state';
	import Bell from '@lucide/svelte/icons/bell';
	import Menu from '@lucide/svelte/icons/menu';
	import Plus from '@lucide/svelte/icons/plus';
	import Search from '@lucide/svelte/icons/search';

	type Props = {
		onmenu: () => void;
	};

	let { onmenu }: Props = $props();

	const titles: Record<string, string> = {
		'/dashboard': 'Overview',
		'/dashboard/bookings': 'Bookings',
		'/dashboard/vehicles': 'Fleet',
		'/dashboard/customers': 'Customers',
		'/dashboard/reports': 'Reports',
		'/dashboard/settings': 'Settings'
	};

	const title = $derived(titles[page.url.pathname] ?? 'Bookar');
</script>

<header
	class="flex h-16 items-center gap-3 border-b border-ink-200 bg-white px-4 sm:px-6"
>
	<button
		type="button"
		class="grid h-10 w-10 place-items-center rounded-md text-ink-600 transition hover:bg-ink-100 lg:hidden"
		onclick={onmenu}
		aria-label="Open navigation"
	>
		<Menu size={20} />
	</button>

	<h1 class="text-lg font-bold tracking-tight text-ink-900">{title}</h1>

	<div class="ml-auto flex items-center gap-2 sm:gap-3">
		<label class="relative hidden md:block">
			<Search size={16} class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
			<input
				type="search"
				placeholder="Search bookings, cars, customers"
				class="h-10 w-64 rounded-md border border-ink-200 bg-ink-50 pr-3 pl-9 text-sm text-ink-800 outline-none transition placeholder:text-ink-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
			/>
		</label>

		<button
			type="button"
			class="relative grid h-10 w-10 place-items-center rounded-md border border-ink-200 text-ink-600 transition hover:bg-ink-100"
			aria-label="Notifications"
		>
			<Bell size={18} />
			<span class="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
		</button>

		<a
			href="/dashboard/bookings/new"
			class="inline-flex h-10 items-center gap-2 rounded-md bg-brand-600 px-3 text-sm font-semibold text-white transition hover:bg-brand-700 sm:px-4"
		>
			<Plus size={17} />
			<span class="hidden sm:inline">New booking</span>
		</a>
	</div>
</header>
