<script lang="ts">
	import Lock from '@lucide/svelte/icons/lock';
	import Mail from '@lucide/svelte/icons/mail';
	import AuthCard from '#lib/components/auth/AuthCard.svelte';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();

	const field =
		'h-11 w-full rounded-md border border-ink-200 bg-ink-50 pr-3 pl-9 text-sm text-ink-800 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100';
</script>

<svelte:head>
	<title>Reset password — Bookar</title>
</svelte:head>

<AuthCard title="Reset your password" subtitle="Enter your email and choose a new password.">
	{#if form?.message}
		<p class="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{form.message}</p>
	{:else if form?.success}
		<p class="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
			{form.success}
		</p>
	{/if}

	<form method="POST" class="space-y-4">
		<label class="block">
			<span class="mb-1.5 block text-sm font-medium text-ink-700">Email</span>
			<span class="relative block">
				<Mail size={16} class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
				<input type="email" name="email" required placeholder="you@example.com" class={field} />
			</span>
		</label>
		<label class="block">
			<span class="mb-1.5 block text-sm font-medium text-ink-700">New password</span>
			<span class="relative block">
				<Lock size={16} class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
				<input type="password" name="password" required minlength="6" placeholder="At least 6 characters" class={field} />
			</span>
		</label>
		<button
			type="submit"
			class="inline-flex h-11 w-full items-center justify-center rounded-md bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
		>
			Reset password
		</button>
	</form>

	<p class="mt-6 text-center text-sm text-ink-500">
		Remembered it?
		<a href="/login" class="font-semibold text-brand-600 hover:text-brand-700">Back to sign in</a>
	</p>
	<p class="mt-2 text-center text-xs text-ink-400">Simulated reset — no email is sent in this prototype.</p>
</AuthCard>
