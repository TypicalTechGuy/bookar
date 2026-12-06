import { and, eq, gte, inArray, lte } from 'drizzle-orm';
import { getDb } from './db';
import { bookings, vehicles } from './schema';

const BLOCKING = ['confirmed', 'pending', 'active'] as const;

/**
 * Recompute a vehicle's status from booking activity.
 * A vehicle under maintenance is left untouched (manual override).
 * Otherwise it is 'rented' while a blocking booking covers today, else 'available'.
 */
export async function syncVehicleStatus(vehicleId: number, today = new Date().toISOString().slice(0, 10)) {
	const db = getDb();
	const [vehicle] = await db
		.select({ status: vehicles.status })
		.from(vehicles)
		.where(eq(vehicles.id, vehicleId))
		.limit(1);
	if (!vehicle || vehicle.status === 'maintenance') return;

	const [active] = await db
		.select({ id: bookings.id })
		.from(bookings)
		.where(
			and(
				eq(bookings.vehicleId, vehicleId),
				inArray(bookings.status, BLOCKING),
				lte(bookings.startDate, today),
				gte(bookings.endDate, today)
			)
		)
		.limit(1);

	const next = active ? 'rented' : 'available';
	if (next !== vehicle.status) {
		await db.update(vehicles).set({ status: next }).where(eq(vehicles.id, vehicleId));
	}
}
