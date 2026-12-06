import { error, redirect } from '@sveltejs/kit';
import { getBooking } from '#lib/server/bookings';
import { getPayment, payBooking } from '#lib/server/payments';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const booking = await getBooking(params.id);
	if (!booking) throw error(404, 'Booking not found');
	const payment = await getPayment(params.id);
	return { booking, payment };
};

export const actions: Actions = {
	pay: async ({ params, locals }) => {
		if (!locals.user) {
			throw redirect(303, `/login?redirectTo=${encodeURIComponent(`/booking/${params.id}`)}`);
		}
		await payBooking(params.id);
		return { success: 'Payment recorded.' };
	}
};
