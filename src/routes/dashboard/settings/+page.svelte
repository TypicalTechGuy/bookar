<script lang="ts">
	import Bell from '@lucide/svelte/icons/bell';
	import Building2 from '@lucide/svelte/icons/building-2';
	import CreditCard from '@lucide/svelte/icons/credit-card';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Save from '@lucide/svelte/icons/save';
	import Card from '#lib/components/Card.svelte';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const s = $derived(data.settings);
	const field =
		'h-10 w-full rounded-md border border-ink-200 bg-ink-50 px-3 text-sm text-ink-800 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100';
</script>

<div class="mx-auto max-w-4xl space-y-6">
	<div>
		<h2 class="text-2xl font-bold tracking-tight text-ink-900">Settings</h2>
		<p class="text-sm text-ink-500">Manage your business profile and notification preferences</p>
	</div>

	{#if form?.message}
		<p class="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{form.message}</p>
	{:else if form?.success}
		<p class="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
			{form.success}
		</p>
	{/if}

	<form method="POST" class="space-y-6">
		<Card title="Business profile" subtitle="Public details shown to customers">
			{#snippet action()}
				<span class="grid h-9 w-9 place-items-center rounded-md bg-brand-50 text-brand-600">
					<Building2 size={18} />
				</span>
			{/snippet}
			<div class="grid gap-4 sm:grid-cols-2">
				<label class="sm:col-span-2">
					<span class="mb-1.5 block text-sm font-medium text-ink-700">Business name</span>
					<input name="businessName" class={field} value={s.businessName} />
				</label>
				<label>
					<span class="mb-1.5 block text-sm font-medium text-ink-700">Support email</span>
					<input type="email" name="email" class={field} value={s.email} />
				</label>
				<label>
					<span class="mb-1.5 block text-sm font-medium text-ink-700">Phone</span>
					<input type="tel" name="phone" class={field} value={s.phone} />
				</label>
				<label class="sm:col-span-2">
					<span class="mb-1.5 block text-sm font-medium text-ink-700">Pickup locations (comma-separated)</span>
					<span class="flex items-center gap-2">
						<MapPin size={16} class="shrink-0 text-ink-400" />
						<input name="locations" class={field} value={s.locations} />
					</span>
				</label>
			</div>
		</Card>

		<Card title="Pricing defaults" subtitle="Applied to new bookings">
			{#snippet action()}
				<span class="grid h-9 w-9 place-items-center rounded-md bg-brand-50 text-brand-600">
					<CreditCard size={18} />
				</span>
			{/snippet}
			<label class="block sm:max-w-xs">
				<span class="mb-1.5 block text-sm font-medium text-ink-700">Currency</span>
				<select name="currency" class={field} value={s.currency}>
					<option value="IDR">IDR (Rp)</option>
					<option value="USD">USD ($)</option>
					<option value="EUR">EUR (€)</option>
				</select>
			</label>
		</Card>

		<Card title="Notifications" subtitle="Email alerts">
			{#snippet action()}
				<span class="grid h-9 w-9 place-items-center rounded-md bg-brand-50 text-brand-600">
					<Bell size={18} />
				</span>
			{/snippet}
			<label class="flex items-center justify-between gap-4">
				<span>
					<span class="block text-sm font-medium text-ink-800">Booking notifications</span>
					<span class="block text-xs text-ink-400">Email alert for every confirmed reservation</span>
				</span>
				<input type="checkbox" name="emailNotifications" class="peer sr-only" checked={s.emailNotifications} />
				<span
					class="relative h-6 w-11 shrink-0 cursor-pointer rounded-full bg-ink-200 transition peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-100 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
				></span>
			</label>
		</Card>

		<div class="flex justify-end">
			<button
				type="submit"
				class="inline-flex h-11 items-center gap-2 rounded-md bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
			>
				<Save size={17} />
				Save changes
			</button>
		</div>
	</form>
</div>
