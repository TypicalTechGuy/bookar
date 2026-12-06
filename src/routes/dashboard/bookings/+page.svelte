<script lang="ts">
	import Download from '@lucide/svelte/icons/download';
	import Clock from '@lucide/svelte/icons/clock';
	import Plus from '@lucide/svelte/icons/plus';
	import Search from '@lucide/svelte/icons/search';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
	import Badge from '#lib/components/Badge.svelte';
	import { money, type BookingStatus } from '#lib/data';
	import { bookingStatus } from '#lib/status';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	type Tab = BookingStatus | 'all';

	const tabs: { key: Tab; label: string }[] = [
		{ key: 'all', label: 'All' },
		{ key: 'pending', label: 'Pending' },
		{ key: 'confirmed', label: 'Confirmed' },
		{ key: 'active', label: 'Active' },
		{ key: 'completed', label: 'Completed' },
		{ key: 'cancelled', label: 'Cancelled' }
	];

	const statusOptions: BookingStatus[] = ['pending', 'confirmed', 'active', 'completed', 'cancelled'];

	let tab = $state<Tab>('all');
	let query = $state('');
	let page = $state(1);
	const perPage = 8;

	$effect(() => {
		// reset to the first page whenever the filters change
		tab;
		query;
		page = 1;
	});

	function count(key: Tab) {
		return key === 'all' ? data.bookings.length : data.bookings.filter((b) => b.status === key).length;
	}

	const filtered = $derived(
		data.bookings.filter((b) => {
			const matchesTab = tab === 'all' || b.status === tab;
			const q = query.trim().toLowerCase();
			const matchesQuery =
				q === '' ||
				[b.id, b.customer, b.vehicle, b.category, b.pickup].some((field) =>
					field.toLowerCase().includes(q)
				);
			return matchesTab && matchesQuery;
		})
	);

	function initials(name: string) {
		return name
			.split(' ')
			.map((p) => p[0])
			.slice(0, 2)
			.join('')
			.toUpperCase();
	}
</script>

<div class="mx-auto max-w-7xl space-y-6">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<h2 class="text-2xl font-bold tracking-tight text-ink-900">Bookings</h2>
			<p class="text-sm text-ink-500">{data.bookings.length} reservations across the fleet</p>
		</div>
		<div class="flex items-center gap-2">
			<a
				href="/dashboard/bookings/export"
				class="inline-flex h-10 items-center gap-2 rounded-md border border-ink-200 bg-white px-3 text-sm font-semibold text-ink-700 transition hover:bg-ink-50"
			>
				<Download size={16} />
				<span class="hidden sm:inline">Export</span>
			</a>
			<a
				href="/dashboard/bookings/new"
				class="inline-flex h-10 items-center gap-2 rounded-md bg-brand-600 px-3 text-sm font-semibold text-white transition hover:bg-brand-700 sm:px-4"
			>
				<Plus size={17} />
				<span class="hidden sm:inline">New booking</span>
			</a>
		</div>
	</div>

	{#if form?.message}
		<p class="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{form.message}</p>
	{:else if form?.success}
		<p class="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
			{form.success}
		</p>
	{/if}

	<div class="overflow-hidden rounded-lg border border-ink-200 bg-white">
		<div class="flex flex-col gap-3 border-b border-ink-100 p-4 lg:flex-row lg:items-center lg:justify-between">
			<div class="flex flex-wrap gap-1">
				{#each tabs as t}
					<button
						type="button"
						onclick={() => (tab = t.key)}
						class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition {tab ===
						t.key
							? 'bg-brand-600 text-white'
							: 'text-ink-600 hover:bg-ink-100'}"
					>
						{t.label}
						<span
							class="rounded-full px-1.5 text-xs {tab === t.key
								? 'bg-white/20 text-white'
								: 'bg-ink-100 text-ink-500'}"
						>
							{count(t.key)}
						</span>
					</button>
				{/each}
			</div>

			<div class="flex items-center gap-2">
				<label class="relative flex-1 lg:w-64">
					<Search
						size={16}
						class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400"
					/>
					<input
						type="search"
						bind:value={query}
						placeholder="Search bookings"
						class="h-10 w-full rounded-md border border-ink-200 bg-ink-50 pr-3 pl-9 text-sm text-ink-800 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
					/>
				</label>
				<button
					type="button"
					class="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-ink-200 text-ink-600 transition hover:bg-ink-50"
					aria-label="More filters"
				>
					<SlidersHorizontal size={17} />
				</button>
			</div>
		</div>

		<div class="overflow-x-auto">
			<table class="w-full min-w-[960px] text-left text-sm">
				<thead class="border-b border-ink-100 text-xs text-ink-400">
					<tr>
						<th class="px-5 py-3 font-medium">Booking</th>
						<th class="px-5 py-3 font-medium">Customer</th>
						<th class="px-5 py-3 font-medium">Vehicle</th>
						<th class="px-5 py-3 font-medium">Route</th>
						<th class="px-5 py-3 font-medium">Dates</th>
						<th class="px-5 py-3 text-right font-medium">Total</th>
						<th class="px-5 py-3 font-medium">Status</th>
						<th class="px-5 py-3 font-medium">Payment</th>
						<th class="px-5 py-3 font-medium">Update</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-ink-100">
					{#each filtered.slice((page - 1) * perPage, page * perPage) as b (b.id)}
						{@const s = bookingStatus(b.status)}
						{@const ps = data.payments[b.id] ?? 'unpaid'}
						<tr class="transition hover:bg-ink-50">
							<td class="px-5 py-3 font-mono text-xs font-medium text-ink-500">{b.id}</td>
							<td class="px-5 py-3">
								<div class="flex items-center gap-3">
									<span
										class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-semibold text-brand-700"
									>
										{initials(b.customer)}
									</span>
									<div class="leading-tight">
										<p class="font-medium text-ink-800">{b.customer}</p>
										<p class="text-xs text-ink-400">{b.email}</p>
									</div>
								</div>
							</td>
							<td class="px-5 py-3">
								<p class="text-ink-700">{b.vehicle}</p>
								<p class="text-xs text-ink-400">{b.category}</p>
							</td>
							<td class="px-5 py-3">
								<div class="flex items-center gap-1.5 text-ink-600">
									<MapPin size={14} class="shrink-0 text-ink-400" />
									<span class="whitespace-nowrap">{b.pickup}</span>
								</div>
								<p class="pl-5 text-xs text-ink-400 whitespace-nowrap">to {b.dropoff}</p>
							</td>
							<td class="px-5 py-3 whitespace-nowrap">
								<p class="text-ink-700">{b.start} → {b.end}</p>
								<p class="text-xs text-ink-400">{b.days} days</p>
							</td>
							<td class="px-5 py-3 text-right font-semibold text-ink-800">{money(b.total)}</td>
							<td class="px-5 py-3"><Badge label={s.label} tone={s.tone} /></td>
							<td class="px-5 py-3">
								<span
									class="rounded-md px-2 py-0.5 text-xs font-semibold {ps === 'paid'
										? 'bg-emerald-50 text-emerald-700'
										: ps === 'refunded'
											? 'bg-ink-100 text-ink-600'
											: 'bg-amber-50 text-amber-700'}"
								>
									{ps === 'paid' ? 'Paid' : ps === 'refunded' ? 'Refunded' : 'Unpaid'}
								</span>
							</td>
							<td class="px-5 py-3">
								<form method="POST" action="?/status" class="flex items-center gap-2">
									<input type="hidden" name="reference" value={b.id} />
									<select
										name="status"
										value={b.status}
										class="h-9 rounded-md border border-ink-200 bg-white px-2 text-xs font-medium text-ink-700 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
									>
										{#each statusOptions as st}<option value={st}>{st}</option>{/each}
									</select>
									<button
										type="submit"
										class="h-9 rounded-md bg-brand-600 px-3 text-xs font-semibold text-white transition hover:bg-brand-700"
									>
										Save
									</button>
								</form>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="9" class="px-5 py-16 text-center text-sm text-ink-400">
								No bookings match your filters.
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="flex items-center justify-between border-t border-ink-100 px-5 py-3 text-xs text-ink-500">
			<p>Showing {Math.min(perPage, filtered.length - (page - 1) * perPage, filtered.length)} of {filtered.length} bookings</p>
			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={() => (page = Math.max(1, page - 1))}
					disabled={page <= 1}
					class="rounded-md border border-ink-200 px-2.5 py-1 font-semibold text-ink-600 transition hover:bg-ink-50 disabled:opacity-40"
				>
					Prev
				</button>
				<span>Page {page} / {Math.max(1, Math.ceil(filtered.length / perPage))}</span>
				<button
					type="button"
					onclick={() => (page = Math.min(Math.max(1, Math.ceil(filtered.length / perPage)), page + 1))}
					disabled={page >= Math.ceil(filtered.length / perPage)}
					class="rounded-md border border-ink-200 px-2.5 py-1 font-semibold text-ink-600 transition hover:bg-ink-50 disabled:opacity-40"
				>
					Next
				</button>
			</div>
		</div>
	</div>
</div>
