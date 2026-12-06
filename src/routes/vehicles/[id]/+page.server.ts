import { error, fail, redirect } from '@sveltejs/kit';
import { getVehicle } from '#lib/server/admin';
import { bookedRanges, createBooking, isAvailable } from '#lib/server/bookings';
import { ratingByVehicle, reviewsForVehicle } from '#lib/server/reviews';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url }) => {
	const vehicle = await getVehicle(params.id);
	if (!vehicle) throw error(404, 'Vehicle not found');

	const [reviews, ratings, booked] = await Promise.all([
		reviewsForVehicle(params.id),
		ratingByVehicle(),
		bookedRanges(params.id)
	]);
	const prefill = {
		from: url.searchParams.get('from') ?? '',
		to: url.searchParams.get('to') ?? '',
		location: url.searchParams.get('location') ?? ''
	};
	return { vehicle, reviews, rating: ratings[params.id] ?? null, prefill, booked };
};

export const actions: Actions = {
	default: async ({ request, params, locals }) => {
		const vehicle = await getVehicle(params.id);
		if (!vehicle) throw error(404, 'Vehicle not found');

		if (!locals.user) {
			throw redirect(303, `/login?redirectTo=${encodeURIComponent(`/vehicles/${params.id}`)}`);
		}

		const data = await request.formData();
		const start = String(data.get('start') ?? '');
		const end = String(data.get('end') ?? '');
		const pickup = String(data.get('pickup') ?? '');
		const dropoff = String(data.get('dropoff') ?? pickup);
		const today = new Date().toISOString().slice(0, 10);

		if (!start || !end) {
			return fail(400, { message: 'Pick-up and return dates are required.', start, end, pickup });
		}
		if (start < today) {
			return fail(400, { message: 'Pick-up date cannot be before today.', start, end, pickup });
		}
		if (end <= start) {
			return fail(400, { message: 'Return date must be after the pick-up date.', start, end, pickup });
		}
		if (!(await isAvailable(vehicle.id, start, end))) {
			return fail(409, {
				message: `${vehicle.name} is already booked for part of those dates. Please choose different dates.`,
				start,
				end,
				pickup
			});
		}

		const booking = await createBooking({
			vehicleCode: vehicle.id,
			start,
			end,
			pickup,
			dropoff,
			userId: locals.user.id,
			name: locals.user.name,
			email: locals.user.email
		});
		throw redirect(303, `/booking/${booking.id}`);
	}
};
