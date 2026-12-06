<script lang="ts">
	import CalendarCheck from '@lucide/svelte/icons/calendar-check';
	import PublicFooter from '#lib/components/landing/PublicFooter.svelte';
	import PublicNav from '#lib/components/landing/PublicNav.svelte';
	import Badge from '#lib/components/Badge.svelte';
	import { money } from '#lib/data';
	import { bookingStatus } from '#lib/status';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const cancellable = (status: string) => status === 'pending' || status === 'confirmed' || status === 'active';
</script>

<svelte:head>
	<title>My bookings — Bookar</title>
	<meta name="description" content="View and manage your Bookar bookings." />
</svelte:head>

<div class="flex min-h-screen flex-col">
	<PublicNav />

	<main class="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">My bookings</h1>
			<p class="mt-1 text-sm text-ink-500">Your past and upcoming reservations.</p>
		</div>
		<a
			href="/#fleet"
			class="inline-flex h-10 items-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700"
		>
			Book another car
		</a>
	</div>

	{#if form?.message}
		<p class="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{form.message}</p>
	{:else if form?.success}
		<p class="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
			{form.success}
		</p>
	{/if}

	{#if data.bookings.length}
		<div class="mt-6 overflow-hidden rounded-lg border border-ink-200 bg-white">
			<div class="overflow-x-auto">
				<table class="w-full min-w-[720px] text-left text-sm">
					<thead class="border-b border-ink-100 text-xs text-ink-400">
						<tr>
							<th class="px-5 py-3 font-medium">Reference</th>
							<th class="px-5 py-3 font-medium">Vehicle</th>
							<th class="px-5 py-3 font-medium">Rental period</th>
							<th class="px-5 py-3 text-right font-medium">Total</th>
							<th class="px-5 py-3 font-medium">Status</th>
							<th class="px-5 py-3 font-medium">Payment</th>
							<th class="px-5 py-3"></th>
						</tr>
					</thead>
					<tbody class="divide-y divide-ink-100">
						{#each data.bookings as b (b.id)}
							{@const s = bookingStatus(b.status)}
						{@const ps = data.payments[b.id] ?? 'unpaid'}
							<tr class="transition hover:bg-ink-50">
								<td class="px-5 py-3 font-mono text-xs font-medium text-ink-500">{b.id}</td>
								<td class="px-5 py-3">
									<p class="text-ink-800">{b.vehicle}</p>
									<p class="text-xs text-ink-400">{b.category}</p>
								</td>
								<td class="px-5 py-3 whitespace-nowrap">
									<p class="text-ink-700">{b.start} → {b.end}</p>
									<p class="text-xs text-ink-400">{b.days} day{b.days > 1 ? 's' : ''}</p>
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
									<div class="flex items-center justify-end gap-2">
										<a
											href="/booking/{b.id}"
											class="text-xs font-semibold text-brand-600 hover:text-brand-700"
										>
											View
										</a>
										{#if cancellable(b.status)}
											<form
												method="POST"
												action="?/cancel"
												onsubmit={(e) => {
													if (!confirm(`Cancel booking ${b.id}?`)) e.preventDefault();
												}}
											>
												<input type="hidden" name="reference" value={b.id} />
												<button
													type="submit"
													class="text-xs font-semibold text-rose-600 hover:text-rose-700"
												>
													Cancel
												</button>
											</form>
										{/if}
									</div>
									{#if b.status === 'completed' && !data.reviewed.includes(b.id)}
										<details class="mt-2">
											<summary
												class="cursor-pointer list-none text-xs font-semibold text-brand-600 hover:text-brand-700"
											>
												Leave a review
											</summary>
											<form method="POST" action="?/review" class="mt-2 space-y-2">
												<input type="hidden" name="reference" value={b.id} />
												<select
													name="rating"
													class="h-8 rounded-md border border-ink-200 bg-white px-2 text-xs text-ink-700"
												>
													<option value="5">5 — Excellent</option>
													<option value="4">4 — Good</option>
													<option value="3">3 — Okay</option>
													<option value="2">2 — Poor</option>
													<option value="1">1 — Bad</option>
												</select>
												<textarea
													name="comment"
													rows="2"
													placeholder="Comment (optional)"
													class="w-48 rounded-md border border-ink-200 bg-white px-2 py-1 text-xs text-ink-700"
												></textarea>
												<button
													type="submit"
													class="rounded-md bg-brand-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-brand-700"
												>
													Submit
												</button>
											</form>
										</details>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{:else}
		<div class="mt-6 rounded-lg border border-dashed border-ink-300 py-16 text-center">
			<CalendarCheck size={28} class="mx-auto text-ink-300" />
			<p class="mt-3 text-sm text-ink-500">You have no bookings yet.</p>
			<a
				href="/#fleet"
				class="mt-4 inline-flex h-10 items-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700"
			>
				Browse vehicles
			</a>
		</div>
	{/if}
	</main>

	<PublicFooter />
</div>
