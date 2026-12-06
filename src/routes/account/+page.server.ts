import { fail, redirect } from '@sveltejs/kit';
import { cancelBooking, listBookingsForEmail } from '#lib/server/bookings';
import { paymentStatusMap } from '#lib/server/payments';
import { addReview, reviewedReferences } from '#lib/server/reviews';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) throw redirect(303, '/login?redirectTo=%2Faccount');

	const [bookings, payments, reviewed] = await Promise.all([
		listBookingsForEmail(locals.user.email),
		paymentStatusMap(),
		reviewedReferences()
	]);
	return { bookings, payments, reviewed: [...reviewed] };
};

export const actions: Actions = {
	cancel: async ({ request, locals }) => {
		if (!locals.user) throw redirect(303, '/login?redirectTo=%2Faccount');

		const data = await request.formData();
		const reference = String(data.get('reference') ?? '');
		const result = await cancelBooking(reference, locals.user.email);
		if (!result) {
			return fail(400, { message: 'Booking not found, or it can no longer be cancelled.' });
		}
		return { success: `${reference} cancelled.` };
	},

	review: async ({ request, locals }) => {
		if (!locals.user) throw redirect(303, '/login?redirectTo=%2Faccount');

		const data = await request.formData();
		const result = await addReview({
			reference: String(data.get('reference') ?? ''),
			email: locals.user.email,
			rating: Number(data.get('rating') ?? 0),
			comment: String(data.get('comment') ?? '').trim()
		});
		if (!result.ok) return fail(400, { message: result.reason });
		return { success: 'Thanks for your review!' };
	}
};
