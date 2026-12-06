import { availableVehicles, listVehicles } from '#lib/server/admin';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const type = url.searchParams.get('type') ?? 'Any vehicle';
	const from = url.searchParams.get('from') ?? '';
	const to = url.searchParams.get('to') ?? '';
	const location = url.searchParams.get('location') ?? 'Jakarta Pusat';

	const searched = Boolean(from && to && from < to);

	let vehicles = await listVehicles();
	if (searched) {
		// Vehicles with free dates: show them as "Available" even if currently rented.
		vehicles = (await availableVehicles(type, from, to)).map((v) => ({ ...v, status: 'available' as const }));
	} else if (type && type !== 'Any vehicle') {
		vehicles = vehicles.filter((v) => v.category === type);
	}

	return { vehicles, filters: { type, from, to, location }, searched };
};
