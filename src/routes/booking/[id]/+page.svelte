<script lang="ts">
	import { page } from '$app/state';
	import CalendarCheck from '@lucide/svelte/icons/calendar-check';
	import Check from '@lucide/svelte/icons/check';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import X from '@lucide/svelte/icons/x';
	import PublicFooter from '#lib/components/landing/PublicFooter.svelte';
	import PublicNav from '#lib/components/landing/PublicNav.svelte';
	import { money } from '#lib/data';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const b = $derived(data.booking);
	const payment = $derived(data.payment);
	const user = $derived(page.data.user);
	const fmt = (s: string) =>
		new Date(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
</script>

<svelte:head>
	<title>Booking {b.id} {b.status === 'cancelled' ? 'cancelled' : 'confirmed'} — Bookar</title>
	<meta name="description" content="Your Bookar booking status." />
</svelte:head>

<PublicNav />

<main class="mx-auto flex max-w-3xl flex-col px-4 py-12 sm:px-6 lg:px-8">
	<div class="text-center">
		{#if b.status === 'cancelled'}
			<span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-100 text-rose-600">
				<X size={28} />
			</span>
			<h1 class="mt-4 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">Booking cancelled</h1>
			<p class="mt-2 text-sm text-ink-500">
				This booking has been cancelled{b.customer && b.customer !== 'Guest' ? `, ${b.customer}` : ''}. Any
				payment is refunded.
			</p>
		{:else}
			<span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-600">
				<CalendarCheck size={28} />
			</span>
			<h1 class="mt-4 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">Booking confirmed</h1>
			<p class="mt-2 text-sm text-ink-500">
				Thanks{b.customer && b.customer !== 'Guest' ? `, ${b.customer}` : ''}. A confirmation has been sent to
				{b.email ? ` ${b.email}` : ' your email'}.
			</p>
		{/if}
	</div>

	<div class="mt-8 overflow-hidden rounded-lg border border-ink-200 bg-white shadow-sm">
		<div class="flex items-center justify-between border-b border-ink-100 px-5 py-4">
			<div>
				<p class="text-xs font-semibold tracking-wider text-ink-400 uppercase">Booking reference</p>
				<p class="text-lg font-bold text-ink-900">{b.id}</p>
			</div>
			<span
				class="rounded-md px-2.5 py-1 text-xs font-semibold capitalize {b.status === 'cancelled'
					? 'bg-rose-50 text-rose-700'
					: 'bg-emerald-50 text-emerald-700'}"
			>
				{b.status}
			</span>
		</div>

		<div class="grid gap-px bg-ink-100 sm:grid-cols-2">
			<div class="bg-white p-5">
				<p class="text-xs font-semibold tracking-wider text-ink-400 uppercase">Vehicle</p>
				<p class="mt-1 font-semibold text-ink-900">{b.vehicle}</p>
				<p class="text-sm text-ink-500">{b.category}</p>
			</div>
			<div class="bg-white p-5">
				<p class="text-xs font-semibold tracking-wider text-ink-400 uppercase">Pick-up</p>
				<p class="mt-1 inline-flex items-center gap-1.5 font-semibold text-ink-900">
					<MapPin size={15} class="text-brand-600" /> {b.pickup}
				</p>
			</div>
			<div class="bg-white p-5">
				<p class="text-xs font-semibold tracking-wider text-ink-400 uppercase">Rental period</p>
				<p class="mt-1 font-semibold text-ink-900">{fmt(b.start)} → {fmt(b.end)}</p>
				<p class="text-sm text-ink-500">{b.days} day{b.days > 1 ? 's' : ''}</p>
			</div>
			<div class="bg-white p-5">
				<p class="text-xs font-semibold tracking-wider text-ink-400 uppercase">Total cost</p>
				<p class="mt-1 text-xl font-bold text-ink-900">{money(b.total)}</p>
				<p class="text-sm text-emerald-700">Taxes & fees included</p>
			</div>
		</div>

		<ul class="flex flex-wrap gap-x-5 gap-y-2 border-t border-ink-100 px-5 py-4 text-sm text-emerald-700">
			<li class="inline-flex items-center gap-1.5"><Check size={15} /> Free cancellation</li>
			<li class="inline-flex items-center gap-1.5"><Check size={15} /> Insurance included</li>
		</ul>
	</div>

	<div class="mt-6 rounded-lg border border-ink-200 bg-white p-5 shadow-sm">
		<div class="flex items-center justify-between">
			<p class="text-sm font-semibold text-ink-900">Payment</p>
			{#if payment?.status === 'paid'}
				<span class="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Paid</span>
			{:else if payment?.status === 'refunded'}
				<span class="rounded-md bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-600">Refunded</span>
			{:else}
				<span class="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">Unpaid</span>
			{/if}
		</div>

		{#if payment?.status === 'paid'}
			<p class="mt-3 text-sm text-ink-600">
				{money(payment.amountPaid)} paid{payment.paymentDate ? ` on ${fmt(payment.paymentDate)}` : ''}.
				Payment status: <span class="font-semibold text-ink-900">{payment.status}</span>.
			</p>
		{:else if payment?.status === 'refunded'}
			<p class="mt-3 text-sm text-ink-600">
				{money(payment.amountPaid)} refunded{payment.paymentDate ? ` (paid ${fmt(payment.paymentDate)})` : ''}
				because this booking was cancelled.
			</p>
		{:else}
			<p class="mt-3 text-sm text-ink-600">
				Amount due: <span class="font-semibold text-ink-900">{money(b.total)}</span>
			</p>
			{#if user}
				<form method="POST" action="?/pay" class="mt-3">
					<button
						type="submit"
						class="inline-flex h-11 w-full items-center justify-center rounded-md bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-700 sm:w-auto"
					>
						Pay now
					</button>
				</form>
			{:else}
				<a
					href="/login?redirectTo={encodeURIComponent(`/booking/${b.id}`)}"
					class="mt-3 inline-flex h-11 items-center justify-center rounded-md bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-700"
				>
					Sign in to pay
				</a>
			{/if}
			<p class="mt-2 text-xs text-ink-400">Simulated payment — no real charge is made.</p>
		{/if}
	</div>

	{#if form?.success}
		<p class="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-center text-sm text-emerald-700">
			{form.success}
		</p>
	{/if}

	<div class="mt-6 grid gap-3 sm:grid-cols-2">
		<a
			href="/account"
			class="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
		>
			View my bookings
		</a>
		<a
			href="/"
			class="inline-flex w-full items-center justify-center gap-2 rounded-md border border-ink-200 bg-white px-5 py-3 text-sm font-semibold text-ink-700 transition hover:bg-ink-50"
		>
			Return home
		</a>
	</div>
</main>

<PublicFooter />
