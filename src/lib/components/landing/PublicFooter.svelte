<script lang="ts">
	import Car from '@lucide/svelte/icons/car';

	const columns = [
		{
			title: 'Cars',
			links: [
				{ href: '/#fleet', label: 'All vehicles' },
				{ href: '/#fleet', label: 'Economy' },
				{ href: '/#fleet', label: 'SUV & 4x4' },
				{ href: '/dashboard', label: 'Fleet dashboard' }
			]
		},
		{
			title: 'Company',
			links: [
				{ href: '#', label: 'About us' },
				{ href: '#', label: 'Careers' },
				{ href: '#', label: 'Press' },
				{ href: '#', label: 'Partners' }
			]
		},
		{
			title: 'Support',
			links: [
				{ href: '/#faq', label: 'Help centre' },
				{ href: '#', label: 'Contact' },
				{ href: '#', label: 'Terms' },
				{ href: '#', label: 'Privacy' }
			]
		}
	];

	const year = new Date().getFullYear();
</script>

<footer class="border-t border-ink-200 bg-white">
	<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
		<div class="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
			<div>
				<a href="/" class="flex items-center gap-2.5">
					<span class="grid h-9 w-9 place-items-center rounded-md bg-brand-600 text-white">
						<Car size={20} />
					</span>
					<span class="text-lg font-extrabold tracking-tight text-ink-900">Bookar</span>
				</a>
				<p class="mt-4 max-w-xs text-sm text-ink-500">
					Self-service vehicle rental and booking for customers, agencies and fleets.
				</p>
			</div>

			{#each columns as col}
				<div>
					<p class="text-sm font-semibold text-ink-900">{col.title}</p>
					<ul class="mt-4 space-y-2.5">
						{#each col.links as link}
							<li>
								<a href={link.href} class="text-sm text-ink-500 transition hover:text-brand-600">
									{link.label}
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>

		<div
			class="mt-10 flex flex-col items-center justify-between gap-3 border-t border-ink-100 pt-6 sm:flex-row"
		>
			<p class="text-xs text-ink-400">© {year} Bookar. All rights reserved.</p>
		</div>
	</div>
</footer>
