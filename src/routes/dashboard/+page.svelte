<script lang="ts">
	import { page } from '$app/state';
	import CalendarCheck from '@lucide/svelte/icons/calendar-check';
	import CircleDollarSign from '@lucide/svelte/icons/circle-dollar-sign';
	import Gauge from '@lucide/svelte/icons/gauge';
	import Users from '@lucide/svelte/icons/users';
	import BarChart from '#lib/components/BarChart.svelte';
	import Badge from '#lib/components/Badge.svelte';
	import Card from '#lib/components/Card.svelte';
	import DonutChart from '#lib/components/DonutChart.svelte';
	import StatCard from '#lib/components/StatCard.svelte';
	import { money } from '#lib/data';
	import { bookingStatus } from '#lib/status';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const icons = [CircleDollarSign, CalendarCheck, Gauge, Users];
	const user = $derived(page.data.user);

	const yearTotal = $derived(data.revenueByMonth.reduce((sum, m) => sum + m.value, 0));
	const fleetTotal = $derived(data.fleet.reduce((sum, f) => sum + f.count, 0));

	const colors: Record<string, string> = {
		available: '#10b981',
		rented: '#0071c2',
		maintenance: '#e0a800'
	};

	const donut = $derived(
		data.fleet.map((row) => ({
			label: row.status,
			value: row.count,
			color: colors[row.status] ?? '#94a3b8'
		}))
	);

	const maxBookings = $derived(
		data.topVehicles.length ? Math.max(...data.topVehicles.map((v) => v.bookings)) : 1
	);

	function initials(name: string) {
		return name
			.split(' ')
			.map((part) => part[0])
			.slice(0, 2)
			.join('')
			.toUpperCase();
	}
</script>

<div class="mx-auto max-w-7xl space-y-6">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<p class="text-sm text-ink-500">Welcome back, {user?.name ?? 'Admin'}</p>
			<h2 class="text-2xl font-bold tracking-tight text-ink-900">Here is today's snapshot</h2>
		</div>
		<p class="text-sm text-ink-400">Live data</p>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		{#each data.kpis as kpi, i}
			<StatCard label={kpi.label} value={kpi.value} delta={kpi.delta} hint={kpi.hint} icon={icons[i]} />
		{/each}
	</div>

	<div class="grid gap-4 lg:grid-cols-5">
		<Card title="Revenue" subtitle="Monthly gross bookings" class="lg:col-span-3" bodyClass="pt-8">
			{#snippet action()}
				<span class="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-600">
					{money(yearTotal)} total
				</span>
			{/snippet}
			<BarChart data={data.revenueByMonth} />
		</Card>

		<Card title="Fleet status" subtitle="{fleetTotal} vehicles total" class="lg:col-span-2">
			{#if donut.length}
				<DonutChart segments={donut} />
			{:else}
				<p class="py-10 text-center text-sm text-ink-400">No vehicles.</p>
			{/if}
		</Card>
	</div>

	<div class="grid gap-4 lg:grid-cols-5">
		<Card title="Recent bookings" subtitle="Latest activity" class="lg:col-span-3" bodyClass="p-0">
			{#snippet action()}
				<a href="/dashboard/bookings" class="text-xs font-semibold text-brand-600 hover:text-brand-700">
					View all
				</a>
			{/snippet}
			<div class="overflow-x-auto">
				<table class="w-full text-left text-sm">
					<thead class="border-b border-ink-100 text-xs text-ink-400">
						<tr>
							<th class="px-5 py-3 font-medium">Customer</th>
							<th class="px-5 py-3 font-medium">Vehicle</th>
							<th class="px-5 py-3 font-medium">Dates</th>
							<th class="px-5 py-3 text-right font-medium">Total</th>
							<th class="px-5 py-3 font-medium">Status</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-ink-100">
						{#each data.recent as b (b.id)}
							{@const s = bookingStatus(b.status)}
							<tr class="transition hover:bg-ink-50">
								<td class="px-5 py-3">
									<div class="flex items-center gap-3">
										<span
											class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-semibold text-brand-700"
										>
											{initials(b.customer)}
										</span>
										<div class="leading-tight">
											<p class="font-medium text-ink-800">{b.customer}</p>
											<p class="text-xs text-ink-400">{b.id}</p>
										</div>
									</div>
								</td>
								<td class="px-5 py-3">
									<p class="text-ink-700">{b.vehicle}</p>
									<p class="text-xs text-ink-400">{b.category}</p>
								</td>
								<td class="px-5 py-3 text-ink-600 whitespace-nowrap">{b.start} → {b.end}</td>
								<td class="px-5 py-3 text-right font-semibold text-ink-800">{money(b.total)}</td>
								<td class="px-5 py-3"><Badge label={s.label} tone={s.tone} /></td>
							</tr>
						{:else}
							<tr>
								<td colspan="5" class="px-5 py-12 text-center text-sm text-ink-400">No bookings yet.</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</Card>

		<Card title="Top vehicles" subtitle="By bookings" class="lg:col-span-2">
			<ul class="space-y-4">
				{#each data.topVehicles as v}
					<li>
						<div class="flex items-center justify-between gap-3 text-sm">
							<div class="min-w-0">
								<p class="truncate font-medium text-ink-800">{v.name}</p>
								<p class="text-xs text-ink-400">{v.category}</p>
							</div>
							<div class="text-right whitespace-nowrap">
								<p class="font-semibold text-ink-800">{money(v.revenue)}</p>
								<p class="text-xs text-ink-400">{v.bookings} bookings</p>
							</div>
						</div>
						<div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
							<div
								class="h-full rounded-full bg-brand-500"
								style="width: {(v.bookings / maxBookings) * 100}%"
							></div>
						</div>
					</li>
				{:else}
					<li class="py-10 text-center text-sm text-ink-400">No data yet.</li>
				{/each}
			</ul>
		</Card>
	</div>
</div>
