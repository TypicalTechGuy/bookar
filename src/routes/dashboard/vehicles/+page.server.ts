import { fail } from '@sveltejs/kit';
import type { VehicleStatus } from '#lib/data';
import {
	createVehicle,
	deleteVehicle,
	getVehicle,
	listVehicles,
	updateVehicle,
	type VehicleInput
} from '#lib/server/admin';
import type { Actions, PageServerLoad } from './$types';

const STATUSES: VehicleStatus[] = ['available', 'rented', 'maintenance'];

export const load: PageServerLoad = async ({ url }) => {
	const editCode = url.searchParams.get('edit');
	return {
		vehicles: await listVehicles(),
		editing: editCode ? await getVehicle(editCode) : undefined,
		adding: url.searchParams.has('add')
	};
};

function parseVehicle(data: FormData): VehicleInput {
	const status = String(data.get('status') ?? 'available') as VehicleStatus;
	return {
		name: String(data.get('name') ?? '').trim(),
		type: String(data.get('type') ?? 'Sedan').trim(),
		plate: String(data.get('plate') ?? '').trim(),
		seats: Math.max(1, Number(data.get('seats') ?? 5) || 5),
		transmission: String(data.get('transmission') ?? 'Automatic'),
		fuel: String(data.get('fuel') ?? 'Petrol').trim(),
		dailyRate: Math.max(0, Number(data.get('dailyRate') ?? 0) || 0),
		status: STATUSES.includes(status) ? status : 'available',
		utilization: Math.min(100, Math.max(0, Number(data.get('utilization') ?? 0) || 0)),
		imageUrl: String(data.get('imageUrl') ?? '').trim() || undefined
	};
}

export const actions: Actions = {
	create: async ({ request }) => {
		const input = parseVehicle(await request.formData());
		if (!input.name || !input.plate || input.dailyRate <= 0) {
			return fail(400, { message: 'Name, plate and a daily rate above 0 are required.' });
		}
		await createVehicle(input);
		return { success: `${input.name} added to the fleet.` };
	},

	update: async ({ request }) => {
		const data = await request.formData();
		const code = String(data.get('code') ?? '');
		const input = parseVehicle(data);
		if (!input.name || !input.plate || input.dailyRate <= 0) {
			return fail(400, { message: 'Name, plate and a daily rate above 0 are required.' });
		}
		const updated = await updateVehicle(code, input);
		if (!updated) return fail(404, { message: 'Vehicle not found.' });
		return { success: `${input.name} updated.` };
	},

	delete: async ({ request }) => {
		const data = await request.formData();
		const code = String(data.get('code') ?? '');
		const result = await deleteVehicle(code);
		if (!result.deleted) return fail(400, { message: result.reason });
		return { success: 'Vehicle removed.' };
	}
};
