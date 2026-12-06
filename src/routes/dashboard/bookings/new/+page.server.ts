import { fail, redirect } from '@sveltejs/kit';
import { getUserByEmail } from '#lib/server/auth';
import { createBooking } from '#lib/server/bookings';
import { listVehicles } from '#lib/server/admin';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { vehicles: await listVehicles() };
};

export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const vehicleCode = String(data.get('vehicle') ?? '');
		const start = String(data.get('start') ?? '');
		const end = String(data.get('end') ?? '');
		const pickup = String(data.get('pickup') ?? '');
		const dropoff = String(data.get('dropoff') ?? pickup);
		const name = String(data.get('name') ?? '').trim();
		const email = String(data.get('email') ?? '').trim().toLowerCase();

		if (!vehicleCode || !start || !end || !email) {
			return fail(400, { message: 'Vehicle, dates and customer email are required.' });
		}
		const today = new Date().toISOString().slice(0, 10);
		if (start < today) {
			return fail(400, { message: 'Pick-up date cannot be before today.' });
		}
		if (end <= start) {
			return fail(400, { message: 'Return date must be after the pick-up date.' });
		}

		const user = await getUserByEmail(email);
		const booking = await createBooking({
			vehicleCode,
			start,
			end,
			pickup,
			dropoff,
			userId: user?.id ?? null,
			name: name || user?.name || 'Guest',
			email
		});
		throw redirect(303, `/booking/${booking.id}`);
	}
};
