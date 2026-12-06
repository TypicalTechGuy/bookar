<script lang="ts">
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const locations = [
		'Jakarta Pusat',
		'Jakarta Selatan',
		'Bandara Soekarno-Hatta',
		'Bandara Halim Perdanakusuma',
		'Stasiun Gambir',
		'Bandung',
		'Surabaya',
		'Medan',
		'Semarang',
		'Denpasar',
		'Yogyakarta',
		'Makassar',
		'Palembang',
		'Balikpapan'
	];

	const field =
		'h-10 w-full rounded-md border border-ink-200 bg-ink-50 px-3 text-sm text-ink-800 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100';

	const today = new Date().toISOString().slice(0, 10);
</script>

<div class="mx-auto max-w-2xl space-y-6">
	<a href="/dashboard/bookings" class="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700">
		<ArrowLeft size={16} /> Back to bookings
	</a>

	<div>
		<h2 class="text-2xl font-bold tracking-tight text-ink-900">New booking</h2>
		<p class="text-sm text-ink-500">Create a reservation on behalf of a customer.</p>
	</div>

	{#if form?.message}
		<p class="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{form.message}</p>
	{/if}

	<form method="POST" class="grid gap-4 rounded-lg border border-ink-200 bg-white p-5 sm:grid-cols-2">
		<label class="sm:col-span-2">
			<span class="mb-1.5 block text-sm font-medium text-ink-700">Vehicle</span>
			<select name="vehicle" class={field} required>
				{#each data.vehicles as v}
					<option value={v.id}>{v.name} — {v.category} ({v.plate})</option>
				{/each}
			</select>
		</label>

		<label>
			<span class="mb-1.5 block text-sm font-medium text-ink-700">Pick-up date</span>
			<input type="date" name="start" min={today} class={field} required />
		</label>
		<label>
			<span class="mb-1.5 block text-sm font-medium text-ink-700">Return date</span>
			<input type="date" name="end" min={today} class={field} required />
		</label>

		<label>
			<span class="mb-1.5 block text-sm font-medium text-ink-700">Pick-up location</span>
			<select name="pickup" class={field}>
				{#each locations as l}<option value={l}>{l}</option>{/each}
			</select>
		</label>
		<label>
			<span class="mb-1.5 block text-sm font-medium text-ink-700">Drop-off location</span>
			<select name="dropoff" class={field}>
				{#each locations as l}<option value={l}>{l}</option>{/each}
			</select>
		</label>

		<label>
			<span class="mb-1.5 block text-sm font-medium text-ink-700">Customer name</span>
			<input type="text" name="name" class={field} placeholder="Customer name" />
		</label>
		<label>
			<span class="mb-1.5 block text-sm font-medium text-ink-700">Customer email</span>
			<input type="email" name="email" class={field} placeholder="customer@example.com" required />
		</label>

		<div class="sm:col-span-2">
			<button
				type="submit"
				class="inline-flex h-10 items-center rounded-md bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
			>
				Create booking
			</button>
		</div>
	</form>
</div>
