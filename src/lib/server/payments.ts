import { and, desc, eq } from 'drizzle-orm';
import { getDb } from './db';
import { bookings, payments } from './schema';

export type PaymentInfo = {
	amountPaid: number;
	paymentDate: string | null;
	status: 'unpaid' | 'paid' | 'refunded';
};

async function bookingRowByReference(reference: string) {
	const db = getDb();
	const [row] = await db
		.select({ id: bookings.id, total: bookings.totalCost })
		.from(bookings)
		.where(eq(bookings.reference, reference))
		.limit(1);
	return row;
}

/** Payment (if any) linked to a booking reference. */
export async function getPayment(reference: string): Promise<PaymentInfo | null> {
	const booking = await bookingRowByReference(reference);
	if (!booking) return null;

	const db = getDb();
	const [row] = await db
		.select()
		.from(payments)
		.where(eq(payments.bookingId, booking.id))
		.orderBy(desc(payments.id))
		.limit(1);

	return row
		? { amountPaid: row.amountPaid, paymentDate: row.paymentDate, status: row.status as PaymentInfo['status'] }
		: null;
}

/** Set of booking references that have a paid payment. */
export async function paidReferences(): Promise<Set<string>> {
	const db = getDb();
	const rows = await db
		.select({ reference: bookings.reference })
		.from(payments)
		.innerJoin(bookings, eq(payments.bookingId, bookings.id))
		.where(eq(payments.status, 'paid'));
	return new Set(rows.map((r) => r.reference));
}

/** Payment status per booking reference (only bookings that have a payment row). */
export async function paymentStatusMap(): Promise<Record<string, PaymentInfo['status']>> {
	const db = getDb();
	const rows = await db
		.select({ reference: bookings.reference, status: payments.status })
		.from(payments)
		.innerJoin(bookings, eq(payments.bookingId, bookings.id));
	const map: Record<string, PaymentInfo['status']> = {};
	for (const r of rows) map[r.reference] = r.status as PaymentInfo['status'];
	return map;
}

/** Mark any paid payment for a booking as refunded (used when a booking is cancelled). */
export async function refundBookingPayments(bookingId: number): Promise<void> {
	const db = getDb();
	await db
		.update(payments)
		.set({ status: 'refunded' })
		.where(and(eq(payments.bookingId, bookingId), eq(payments.status, 'paid')));
}

/** Simulated payment: records a paid payment for the booking's total cost. */
export async function payBooking(reference: string): Promise<PaymentInfo> {
	const booking = await bookingRowByReference(reference);
	if (!booking) throw new Error(`Unknown booking: ${reference}`);

	const db = getDb();
	const [existing] = await db
		.select()
		.from(payments)
		.where(eq(payments.bookingId, booking.id))
		.limit(1);

	const now = new Date().toISOString();

	if (existing) {
		const [row] = await db
			.update(payments)
			.set({ status: 'paid', amountPaid: booking.total, paymentDate: now })
			.where(eq(payments.id, existing.id))
			.returning();
		return { amountPaid: row.amountPaid, paymentDate: row.paymentDate, status: row.status as PaymentInfo['status'] };
	}

	const [row] = await db
		.insert(payments)
		.values({ bookingId: booking.id, amountPaid: booking.total, paymentDate: now, status: 'paid' })
		.returning();
	return { amountPaid: row.amountPaid, paymentDate: row.paymentDate, status: row.status as PaymentInfo['status'] };
}
