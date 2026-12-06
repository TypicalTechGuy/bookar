<script lang="ts">
	import ClipboardList from '@lucide/svelte/icons/clipboard-list';
	import Gauge from '@lucide/svelte/icons/gauge';
	import Wallet from '@lucide/svelte/icons/wallet';
	import Badge from '#lib/components/Badge.svelte';
	import BarChart from '#lib/components/BarChart.svelte';
	import { money } from '#lib/data';
	import { bookingStatus, vehicleStatus } from '#lib/status';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const shortMonth = $derived(
		data.revenue.byMonth.map((m) => ({
			month: new Date(`${m.month}-01`).toLocaleDateString('en-GB', { month: 'short' }),
			value: m.value
		}))
	);

	const totalFleet = $derived(data.availability.length);
	const freeNow = $derived(data.availability.filter((v) => v.isFree).length);
</script>

<div class="mx-auto max-w-7xl space-y-6">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<h2 class="text-2xl font-bold tracking-tight text-ink-900">Reports</h2>
			<p class="text-sm text-ink-500">Vehicle availability, booking summary and revenue</p>
		</div>
		<form method="GET" class="flex flex-wrap items-end gap-2">
			<label>
				<span class="mb-1.5 block text-xs font-medium text-ink-500">From</span>
				<input
					type="date"
					name="from"
					value={data.from}
					class="h-10 rounded-md border border-ink-200 bg-white px-3 text-sm text-ink-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
				/>
			</label>
			<label>
				<span class="mb-1.5 block text-xs font-medium text-ink-500">To</span>
				<input
					type="date"
					name="to"
					value={data.to}
					class="h-10 rounded-md border border-ink-200 bg-white px-3 text-sm text-ink-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
				/>
			</label>
			<button
				type="submit"
				class="inline-flex h-10 items-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700"
			>
				Apply
			</button>
		</form>
	</div>

	<div class="grid gap-4 sm:grid-cols-3">
		<div class="rounded-lg border border-ink-200 bg-white p-5">
			<div class="flex items-center justify-between">
				<p class="text-sm font-medium text-ink-500">Revenue ({data.from} → {data.to})</p>
				<Wallet size={18} class="text-brand-600" />
			</div>
			<p class="mt-2 text-2xl font-bold tracking-tight text-ink-900">{money(data.revenue.total)}</p>
			<p class="mt-1 text-xs text-ink-400">{data.revenue.bookingCount} bookings in range</p>
			<p class="mt-1 text-xs font-medium text-emerald-700">Paid: {money(data.revenue.paidTotal)}</p>
		</div>
		<div class="rounded-lg border border-ink-200 bg-white p-5">
			<div class="flex items-center justify-between">
				<p class="text-sm font-medium text-ink-500">Fleet size</p>
				<Gauge size={18} class="text-brand-600" />
			</div>
			<p class="mt-2 text-2xl font-bold tracking-tight text-ink-900">{totalFleet}</p>
			<p class="mt-1 text-xs text-ink-400">{freeNow} available now</p>
		</div>
		<div class="rounded-lg border border-ink-200 bg-white p-5">
			<div class="flex items-center justify-between">
				<p class="text-sm font-medium text-ink-500">Bookings in range</p>
				<ClipboardList size={18} class="text-brand-600" />
			</div>
			<p class="mt-2 text-2xl font-bold tracking-tight text-ink-900">{data.summary.length}</p>
			<p class="mt-1 text-xs text-ink-400">Rental period overlaps the range</p>
		</div>
	</div>

	<section class="rounded-lg border border-ink-200 bg-white">
		<h3 class="border-b border-ink-100 px-5 py-4 text-sm font-semibold text-ink-900">Revenue report</h3>
		<div class="p-5">
			{#if shortMonth.length}
				<BarChart data={shortMonth} />
			{:else}
				<p class="py-10 text-center text-sm text-ink-400">No bookings in this period.</p>
			{/if}
		</div>
	</section>

	<section class="overflow-hidden rounded-lg border border-ink-200 bg-white">
		<h3 class="border-b border-ink-100 px-5 py-4 text-sm font-semibold text-ink-900">
			Vehicle availability report
		</h3>
		<div class="overflow-x-auto">
			<table class="w-full min-w-[720px] text-left text-sm">
				<thead class="border-b border-ink-100 text-xs text-ink-400">
					<tr>
						<th class="px-5 py-3 font-medium">Vehicle</th>
						<th class="px-5 py-3 font-medium">Plate</th>
						<th class="px-5 py-3 font-medium">Type</th>
						<th class="px-5 py-3 font-medium">Status</th>
						<th class="px-5 py-3 text-right font-medium">Daily rate</th>
						<th class="px-5 py-3 font-medium">Next available</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-ink-100">
					{#each data.availability as v (v.id)}
						{@const s = vehicleStatus(v.status)}
						<tr class="transition hover:bg-ink-50">
							<td class="px-5 py-3 font-medium text-ink-800">{v.name}</td>
							<td class="px-5 py-3 font-mono text-xs text-ink-500">{v.plate}</td>
							<td class="px-5 py-3 text-ink-600">{v.category}</td>
							<td class="px-5 py-3"><Badge label={s.label} tone={s.tone} /></td>
							<td class="px-5 py-3 text-right font-semibold text-ink-800">{money(v.rate)}</td>
							<td class="px-5 py-3">
								<span class={v.isFree ? 'font-medium text-emerald-600' : 'font-medium text-amber-600'}>
									{v.nextAvailable}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section class="overflow-hidden rounded-lg border border-ink-200 bg-white">
		<h3 class="border-b border-ink-100 px-5 py-4 text-sm font-semibold text-ink-900">
			Booking summary report
		</h3>
		<div class="overflow-x-auto">
			<table class="w-full min-w-[880px] text-left text-sm">
				<thead class="border-b border-ink-100 text-xs text-ink-400">
					<tr>
						<th class="px-5 py-3 font-medium">Booking ID</th>
						<th class="px-5 py-3 font-medium">Customer</th>
						<th class="px-5 py-3 font-medium">Vehicle</th>
						<th class="px-5 py-3 font-medium">Rental period</th>
						<th class="px-5 py-3 text-right font-medium">Total cost</th>
						<th class="px-5 py-3 font-medium">Status</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-ink-100">
					{#each data.summary as b (b.id)}
						{@const s = bookingStatus(b.status)}
						<tr class="transition hover:bg-ink-50">
							<td class="px-5 py-3 font-mono text-xs font-medium text-ink-500">{b.id}</td>
							<td class="px-5 py-3 text-ink-800">{b.customer}</td>
							<td class="px-5 py-3 text-ink-600">{b.vehicle}</td>
							<td class="px-5 py-3 text-ink-600 whitespace-nowrap">{b.start} → {b.end}</td>
							<td class="px-5 py-3 text-right font-semibold text-ink-800">{money(b.total)}</td>
							<td class="px-5 py-3"><Badge label={s.label} tone={s.tone} /></td>
						</tr>
					{:else}
						<tr>
							<td colspan="6" class="px-5 py-16 text-center text-sm text-ink-400">
								No bookings in this period.
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</div>
