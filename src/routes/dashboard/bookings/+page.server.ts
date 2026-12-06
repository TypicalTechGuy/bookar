import { fail } from '@sveltejs/kit';
import type { BookingStatus } from '#lib/data';
import { updateBookingStatus } from '#lib/server/admin';
import { listBookings } from '#lib/server/bookings';
import { paymentStatusMap } from '#lib/server/payments';
import type { Actions, PageServerLoad } from './$types';

const STATUSES: BookingStatus[] = ['pending', 'confirmed', 'active', 'completed', 'cancelled'];

export const load: PageServerLoad = async () => {
	const [bookings, payments] = await Promise.all([listBookings(), paymentStatusMap()]);
	return { bookings, payments };
};

export const actions: Actions = {
	status: async ({ request }) => {
		const data = await request.formData();
		const reference = String(data.get('reference') ?? '');
		const status = String(data.get('status') ?? '') as BookingStatus;

		if (!STATUSES.includes(status)) return fail(400, { message: 'Invalid status value.' });

		const updated = await updateBookingStatus(reference, status);
		if (!updated) return fail(404, { message: 'Booking not found.' });
		return { success: `${reference} set to ${status}.` };
	}
};
