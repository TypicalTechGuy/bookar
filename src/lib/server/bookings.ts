import { and, desc, eq, gt, inArray, lt } from 'drizzle-orm';
import type { Booking, BookingStatus } from '#lib/data';
import { getDb } from './db';
import { refundBookingPayments } from './payments';
import { bookings, vehicles } from './schema';
import { syncVehicleStatus } from './vehicleStatus';

const BLOCKING: BookingStatus[] = ['confirmed', 'pending', 'active'];

export function daysBetween(start: string, end: string): number {
	const ms = new Date(end).getTime() - new Date(start).getTime();
	return Math.max(1, Math.round(ms / 86_400_000));
}

type VehicleRow = typeof vehicles.$inferSelect;
type BookingRow = typeof bookings.$inferSelect;

export function toBooking(row: BookingRow, vehicle: VehicleRow): Booking {
	return {
		id: row.reference,
		customer: row.customerName ?? 'Guest',
		email: row.customerEmail ?? '',
		vehicle: vehicle.name,
		category: vehicle.type,
		pickup: row.pickup ?? '',
		dropoff: row.dropoff ?? '',
		start: row.startDate,
		end: row.endDate,
		days: daysBetween(row.startDate, row.endDate),
		total: row.totalCost,
		status: row.status as BookingStatus
	};
}

async function vehicleByCode(code: string) {
	const db = getDb();
	const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.code, code)).limit(1);
	return vehicle;
}

/**
 * Bookings that clash with [start, end) for a vehicle.
 * Overlap rule: requested start < existing end AND requested end > existing start.
 */
export async function findConflicts(code: string, start: string, end: string): Promise<Booking[]> {
	const vehicle = await vehicleByCode(code);
	if (!vehicle) return [];

	const db = getDb();
	const rows = await db
		.select()
		.from(bookings)
		.where(
			and(
				eq(bookings.vehicleId, vehicle.id),
				inArray(bookings.status, BLOCKING),
				lt(bookings.startDate, end),
				gt(bookings.endDate, start)
			)
		);
	return rows.map((row) => toBooking(row, vehicle));
}

export async function isAvailable(code: string, start: string, end: string): Promise<boolean> {
	return (await findConflicts(code, start, end)).length === 0;
}

/** Date ranges already booked (blocking) for a vehicle, for disabling in a calendar. */
export async function bookedRanges(code: string): Promise<{ start: string; end: string }[]> {
	const vehicle = await vehicleByCode(code);
	if (!vehicle) return [];
	const db = getDb();
	return db
		.select({ start: bookings.startDate, end: bookings.endDate })
		.from(bookings)
		.where(and(eq(bookings.vehicleId, vehicle.id), inArray(bookings.status, BLOCKING)));
}

export async function getBooking(reference: string): Promise<Booking | undefined> {
	const db = getDb();
	const [row] = await db
		.select({ booking: bookings, vehicle: vehicles })
		.from(bookings)
		.innerJoin(vehicles, eq(bookings.vehicleId, vehicles.id))
		.where(eq(bookings.reference, reference))
		.limit(1);
	return row ? toBooking(row.booking, row.vehicle) : undefined;
}

export async function listBookings(): Promise<Booking[]> {
	const db = getDb();
	const rows = await db
		.select({ booking: bookings, vehicle: vehicles })
		.from(bookings)
		.innerJoin(vehicles, eq(bookings.vehicleId, vehicles.id))
		.orderBy(bookings.id);
	return rows.map((row) => toBooking(row.booking, row.vehicle));
}

/** Bookings belonging to a customer (matched by the email on the session). */
export async function listBookingsForEmail(email: string): Promise<Booking[]> {
	const db = getDb();
	const rows = await db
		.select({ booking: bookings, vehicle: vehicles })
		.from(bookings)
		.innerJoin(vehicles, eq(bookings.vehicleId, vehicles.id))
		.where(eq(bookings.customerEmail, email))
		.orderBy(desc(bookings.startDate));
	return rows.map((row) => toBooking(row.booking, row.vehicle));
}

async function nextReference(): Promise<string> {
	const db = getDb();
	const rows = await db.select({ reference: bookings.reference }).from(bookings);
	const max = rows.reduce((m, r) => Math.max(m, Number(r.reference.replace(/\D/g, '')) || 0), 1042);
	return `BK-${max + 1}`;
}

export type NewBooking = {
	vehicleCode: string;
	start: string;
	end: string;
	pickup: string;
	dropoff?: string;
	userId?: number | null;
	name: string;
	email: string;
};

export async function createBooking(input: NewBooking): Promise<Booking> {
	const vehicle = await vehicleByCode(input.vehicleCode);
	if (!vehicle) throw new Error(`Unknown vehicle: ${input.vehicleCode}`);

	const days = daysBetween(input.start, input.end);
	const reference = await nextReference();

	const db = getDb();
	const [row] = await db
		.insert(bookings)
		.values({
			reference,
			userId: input.userId ?? null,
			vehicleId: vehicle.id,
			startDate: input.start,
			endDate: input.end,
			totalCost: vehicle.dailyRate * days,
			status: 'confirmed',
			pickup: input.pickup,
			dropoff: input.dropoff ?? input.pickup,
			customerName: input.name || 'Guest',
			customerEmail: input.email
		})
		.returning();

	await syncVehicleStatus(vehicle.id);
	return toBooking(row, vehicle);
}

/** Cancel a booking owned by the given email (customers cannot cancel completed bookings). */
export async function cancelBooking(reference: string, email: string): Promise<Booking | undefined> {
	const db = getDb();
	const [existing] = await db
		.select({ booking: bookings, vehicle: vehicles })
		.from(bookings)
		.innerJoin(vehicles, eq(bookings.vehicleId, vehicles.id))
		.where(eq(bookings.reference, reference))
		.limit(1);

	if (!existing) return undefined;
	if (existing.booking.customerEmail !== email) return undefined;
	if (existing.booking.status === 'completed' || existing.booking.status === 'cancelled') return undefined;

	const [row] = await db
		.update(bookings)
		.set({ status: 'cancelled' })
		.where(eq(bookings.reference, reference))
		.returning();

	await refundBookingPayments(row.id);
	await syncVehicleStatus(row.vehicleId);
	return toBooking(row, existing.vehicle);
}
