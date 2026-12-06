import { desc, eq, sql } from 'drizzle-orm';
import { getDb } from './db';
import { bookings, reviews, vehicles } from './schema';

export type ReviewInput = {
	reference: string;
	email: string;
	rating: number;
	comment: string;
};

export type ReviewView = {
	rating: number;
	comment: string | null;
	createdAt: string;
};

/** Only the owner of a completed booking may review it, once. */
export async function addReview(input: ReviewInput): Promise<{ ok: boolean; reason?: string }> {
	const db = getDb();
	const [booking] = await db
		.select()
		.from(bookings)
		.where(eq(bookings.reference, input.reference))
		.limit(1);

	if (!booking) return { ok: false, reason: 'Booking not found.' };
	if (booking.customerEmail !== input.email) return { ok: false, reason: 'Not your booking.' };
	if (booking.status !== 'completed') {
		return { ok: false, reason: 'You can review a booking once it is completed.' };
	}

	const [existing] = await db
		.select({ id: reviews.id })
		.from(reviews)
		.where(eq(reviews.bookingId, booking.id))
		.limit(1);
	if (existing) return { ok: false, reason: 'This booking has already been reviewed.' };

	await db.insert(reviews).values({
		bookingId: booking.id,
		vehicleId: booking.vehicleId,
		userId: booking.userId,
		rating: Math.min(5, Math.max(1, Math.round(input.rating))),
		comment: input.comment || null,
		createdAt: new Date().toISOString()
	});
	return { ok: true };
}

/** Average rating per vehicle code, plus review count. */
export async function ratingByVehicle(): Promise<Record<string, { avg: number; count: number }>> {
	const db = getDb();
	const rows = await db
		.select({
			code: vehicles.code,
			avg: sql<number>`avg(${reviews.rating})`,
			count: sql<number>`count(*)`
		})
		.from(reviews)
		.innerJoin(vehicles, eq(reviews.vehicleId, vehicles.id))
		.groupBy(vehicles.code);

	const map: Record<string, { avg: number; count: number }> = {};
	for (const r of rows) map[r.code] = { avg: Math.round(r.avg * 10) / 10, count: r.count };
	return map;
}

export async function reviewsForVehicle(code: string): Promise<ReviewView[]> {
	const db = getDb();
	return db
		.select({ rating: reviews.rating, comment: reviews.comment, createdAt: reviews.createdAt })
		.from(reviews)
		.innerJoin(vehicles, eq(reviews.vehicleId, vehicles.id))
		.where(eq(vehicles.code, code))
		.orderBy(desc(reviews.createdAt));
}

/** Booking references that already have a review. */
export async function reviewedReferences(): Promise<Set<string>> {
	const db = getDb();
	const rows = await db
		.select({ reference: bookings.reference })
		.from(reviews)
		.innerJoin(bookings, eq(reviews.bookingId, bookings.id));
	return new Set(rows.map((r) => r.reference));
}
