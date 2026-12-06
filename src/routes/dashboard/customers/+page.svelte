<script lang="ts">
	import Download from '@lucide/svelte/icons/download';
	import Mail from '@lucide/svelte/icons/mail';
	import Phone from '@lucide/svelte/icons/phone';
	import Plus from '@lucide/svelte/icons/plus';
	import Search from '@lucide/svelte/icons/search';
	import Star from '@lucide/svelte/icons/star';
	import Badge from '#lib/components/Badge.svelte';
	import { money, type Customer } from '#lib/data';
	import { bookingStatus, type Tone } from '#lib/status';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let query = $state('');
	let page = $state(1);
	const perPage = 8;

	$effect(() => {
		query;
		page = 1;
	});

	const tierTone: Record<Customer['tier'], Tone> = {
		VIP: 'amber',
		Regular: 'sky',
		New: 'slate'
	};

	const filtered = $derived(
		data.customers.filter((c) => {
			const q = query.trim().toLowerCase();
			return q === '' || [c.name, c.email, c.phone].some((f) => f.toLowerCase().includes(q));
		})
	);

	const topSpenders = $derived([...data.customers].sort((a, b) => b.spent - a.spent).slice(0, 3));

	const avgSpend = $derived(
		data.customers.length
			? Math.round(data.customers.reduce((sum, c) => sum + c.spent, 0) / data.customers.length)
			: 0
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
			<h2 class="text-2xl font-bold tracking-tight text-ink-900">Customers</h2>
			<p class="text-sm text-ink-500">
				{data.customers.length} registered renters · {money(avgSpend)} avg. spend
			</p>
		</div>
		<a
			href="/dashboard/customers/export"
			class="inline-flex h-10 items-center gap-2 rounded-md border border-ink-200 bg-white px-3 text-sm font-semibold text-ink-700 transition hover:bg-ink-50"
		>
			<Download size={16} />
			<span class="hidden sm:inline">Export</span>
		</a>
	</div>

	<div class="grid gap-4 lg:grid-cols-3">
		{#each topSpenders as c, i}
			<div class="rounded-lg border border-ink-200 bg-white p-5">
				<div class="flex items-center justify-between">
					<div class="flex items-center gap-3">
						<span
							class="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700"
						>
							{initials(c.name)}
						</span>
						<div class="leading-tight">
							<p class="font-semibold text-ink-900">{c.name}</p>
							<p class="text-xs text-ink-400">{c.bookings} bookings</p>
						</div>
					</div>
					<span
						class="grid h-7 w-7 place-items-center rounded-full bg-amber-50 text-xs font-bold text-amber-600"
					>
						#{i + 1}
					</span>
				</div>
				<div class="mt-4 flex items-end justify-between">
					<div>
						<p class="text-xs text-ink-400">Lifetime spend</p>
						<p class="text-xl font-bold text-ink-900">{money(c.spent)}</p>
					</div>
					<Badge label={c.tier} tone={tierTone[c.tier]} />
				</div>
			</div>
		{/each}
	</div>

	<div class="overflow-hidden rounded-lg border border-ink-200 bg-white">
		<div class="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center sm:justify-between">
			<h3 class="inline-flex items-center gap-2 text-sm font-semibold text-ink-900">
				<Star size={16} class="text-brand-500" /> All customers
			</h3>
			<label class="relative sm:w-64">
				<Search size={16} class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
				<input
					type="search"
					bind:value={query}
					placeholder="Search customers"
					class="h-10 w-full rounded-md border border-ink-200 bg-ink-50 pr-3 pl-9 text-sm text-ink-800 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
				/>
			</label>
		</div>

		<div class="overflow-x-auto">
			<table class="w-full min-w-[820px] text-left text-sm">
				<thead class="border-b border-ink-100 text-xs text-ink-400">
					<tr>
						<th class="px-5 py-3 font-medium">Customer</th>
						<th class="px-5 py-3 font-medium">Contact</th>
						<th class="px-5 py-3 text-center font-medium">Bookings</th>
						<th class="px-5 py-3 text-right font-medium">Spent</th>
						<th class="px-5 py-3 font-medium">Tier</th>
						<th class="px-5 py-3 font-medium">History</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-ink-100">
					{#each filtered.slice((page - 1) * perPage, page * perPage) as c (c.id)}
						<tr class="align-top transition hover:bg-ink-50">
							<td class="px-5 py-3">
								<div class="flex items-center gap-3">
									<span
										class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-100 text-[11px] font-semibold text-ink-600"
									>
										{initials(c.name)}
									</span>
									<p class="font-medium text-ink-800">{c.name}</p>
								</div>
							</td>
							<td class="px-5 py-3">
								<p class="inline-flex items-center gap-1.5 text-ink-600">
									<Mail size={13} class="text-ink-400" /> {c.email}
								</p>
								{#if c.phone}
									<p class="inline-flex items-center gap-1.5 text-xs text-ink-400">
										<Phone size={12} /> {c.phone}
									</p>
								{/if}
							</td>
							<td class="px-5 py-3 text-center font-semibold text-ink-700">{c.bookings}</td>
							<td class="px-5 py-3 text-right font-semibold text-ink-800">{money(c.spent)}</td>
							<td class="px-5 py-3"><Badge label={c.tier} tone={tierTone[c.tier]} /></td>
							<td class="px-5 py-3">
								<details class="group">
									<summary
										class="inline-flex cursor-pointer list-none items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
									>
										{c.bookings} booking{c.bookings > 1 ? 's' : ''}
									</summary>
									<ul class="mt-2 w-72 space-y-1.5">
										{#each c.history as h (h.id)}
											{@const s = bookingStatus(h.status)}
											<li class="flex items-center justify-between gap-3 rounded-md bg-ink-50 px-2.5 py-1.5">
												<div class="min-w-0">
													<p class="truncate text-xs font-medium text-ink-700">{h.vehicle}</p>
													<p class="text-[11px] text-ink-400">{h.start} → {h.end}</p>
												</div>
												<div class="text-right">
													<p class="text-xs font-semibold text-ink-800">{money(h.total)}</p>
													<span class="text-[11px] capitalize text-ink-400">{s.label}</span>
												</div>
											</li>
										{/each}
									</ul>
								</details>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="6" class="px-5 py-16 text-center text-sm text-ink-400">
								No customers found.
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<div class="flex items-center justify-between border-t border-ink-100 px-5 py-3 text-xs text-ink-500">
			<p>Showing {Math.min(perPage, filtered.length - (page - 1) * perPage, filtered.length)} of {filtered.length} customers</p>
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
