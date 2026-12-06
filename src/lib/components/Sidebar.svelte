<script lang="ts">
	import { page } from '$app/state';
	import BarChart3 from '@lucide/svelte/icons/bar-chart-3';
	import CalendarCheck from '@lucide/svelte/icons/calendar-check';
	import Car from '@lucide/svelte/icons/car';
	import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
	import LogOut from '@lucide/svelte/icons/log-out';
	import Settings from '@lucide/svelte/icons/settings';
	import Users from '@lucide/svelte/icons/users';

	type Props = {
		open: boolean;
		onclose: () => void;
	};

	let { open, onclose }: Props = $props();

	const nav = [
		{ href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
		{ href: '/dashboard/bookings', label: 'Bookings', icon: CalendarCheck },
		{ href: '/dashboard/vehicles', label: 'Fleet', icon: Car },
		{ href: '/dashboard/customers', label: 'Customers', icon: Users },
		{ href: '/dashboard/reports', label: 'Reports', icon: BarChart3 },
		{ href: '/dashboard/settings', label: 'Settings', icon: Settings }
	];

	function isActive(href: string) {
		return href === '/dashboard'
			? page.url.pathname === '/dashboard'
			: page.url.pathname.startsWith(href);
	}

	const user = $derived(page.data.user);

	function initials(name: string) {
		return name
			.split(' ')
			.map((p) => p[0])
			.slice(0, 2)
			.join('')
			.toUpperCase();
	}
</script>

{#if open}
	<button
		type="button"
		class="fixed inset-0 z-30 bg-ink-950/40 lg:hidden"
		onclick={onclose}
		aria-label="Close navigation"
	></button>
{/if}

<aside
	class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-ink-200 bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 {open
		? 'translate-x-0'
		: '-translate-x-full'}"
>
	<div class="flex h-16 items-center gap-2.5 border-b border-ink-100 px-5">
		<span class="grid h-9 w-9 place-items-center rounded-md bg-brand-600 text-white">
			<Car size={20} />
		</span>
		<div class="leading-tight">
			<p class="text-base font-extrabold tracking-tight text-ink-900">Bookar</p>
			<p class="text-[11px] font-medium text-ink-400">Fleet operations</p>
		</div>
	</div>

	<nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
		<p class="px-3 pb-1 text-[11px] font-semibold tracking-wider text-ink-400 uppercase">Manage</p>
		{#each nav as item}
			{@const Icon = item.icon}
			{@const active = isActive(item.href)}
			<a
				href={item.href}
				onclick={onclose}
				aria-current={active ? 'page' : undefined}
				class="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition {active
					? 'bg-brand-600 text-white'
					: 'text-ink-600 hover:bg-ink-100 hover:text-ink-900'}"
			>
				<Icon size={18} class="shrink-0" />
				<span>{item.label}</span>
			</a>
		{/each}
	</nav>

	<div class="p-3">
		<div class="rounded-md border border-brand-200 bg-brand-50 p-4">
			<p class="text-sm font-semibold text-brand-900">8 vehicles idle</p>
			<p class="mt-1 text-xs text-brand-800/80">Offer a weekend discount to lift utilization.</p>
			<a
				href="/dashboard/vehicles"
				onclick={onclose}
				class="mt-3 inline-flex text-xs font-semibold text-brand-700 underline underline-offset-2"
			>
				View fleet
			</a>
		</div>
		<div class="mt-3 flex items-center gap-3 rounded-md px-3 py-2">
			<span class="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-xs font-semibold text-white">
				{user ? initials(user.name) : '?'}
			</span>
			<div class="min-w-0 flex-1 leading-tight">
				<p class="truncate text-sm font-semibold text-ink-800">{user?.name ?? 'Guest'}</p>
				<p class="truncate text-xs text-ink-400 capitalize">{user?.role ?? ''}</p>
			</div>
			<form method="POST" action="/logout">
				<button
					type="submit"
					class="grid h-8 w-8 place-items-center rounded-md text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
					aria-label="Log out"
				>
					<LogOut size={16} />
				</button>
			</form>
		</div>
	</div>
</aside>
