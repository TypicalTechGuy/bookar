import { and, asc, eq, gt, gte, inArray, lt } from 'drizzle-orm';
import type { Booking, BookingStatus, Customer, Vehicle, VehicleStatus } from '#lib/data';
import { toBooking } from './bookings';
import { getDb } from './db';
import { paidReferences } from './payments';
import { bookings, vehicles } from './schema';
import { syncVehicleStatus } from './vehicleStatus';

type VehicleRow = typeof vehicles.$inferSelect;

const BLOCKING: BookingStatus[] = ['confirmed', 'pending', 'active'];

function toVehicle(row: VehicleRow): Vehicle {
	return {
		id: row.code,
		name: row.name,
		plate: row.plate,
		category: row.type,
		seats: row.seats,
		transmission: row.transmission as Vehicle['transmission'],
		fuel: row.fuel,
		rate: row.dailyRate,
		status: row.status as VehicleStatus,
		utilization: row.utilization,
		imageUrl: row.imageUrl
	};
}

export type VehicleInput = {
	name: string;
	type: string;
	plate: string;
	seats: number;
	transmission: string;
	fuel: string;
	dailyRate: number;
	status: VehicleStatus;
	utilization: number;
	imageUrl?: string;
};

export async function listVehicles(): Promise<Vehicle[]> {
	const db = getDb();
	const rows = await db.select().from(vehicles).orderBy(asc(vehicles.code));
	return rows.map(toVehicle);
}

export async function getVehicle(code: string): Promise<Vehicle | undefined> {
	const db = getDb();
	const [row] = await db.select().from(vehicles).where(eq(vehicles.code, code)).limit(1);
	return row ? toVehicle(row) : undefined;
}

async function nextVehicleCode(): Promise<string> {
	const db = getDb();
	const rows = await db.select({ code: vehicles.code }).from(vehicles);
	const max = rows.reduce((m, r) => Math.max(m, Number(r.code.replace(/\D/g, '')) || 0), 0);
	return `V-${String(max + 1).padStart(2, '0')}`;
}

export async function createVehicle(input: VehicleInput): Promise<Vehicle> {
	const db = getDb();
	const code = await nextVehicleCode();
	const [row] = await db
		.insert(vehicles)
		.values({
			code,
			name: input.name,
			type: input.type,
			model: input.name,
			plate: input.plate,
			seats: input.seats,
			transmission: input.transmission,
			fuel: input.fuel,
			dailyRate: input.dailyRate,
			status: input.status,
			utilization: input.utilization,
			imageUrl: input.imageUrl || null
		})
		.returning();
	return toVehicle(row);
}

export async function updateVehicle(code: string, input: VehicleInput): Promise<Vehicle | undefined> {
	const db = getDb();
	const [row] = await db
		.update(vehicles)
		.set({
			name: input.name,
			type: input.type,
			plate: input.plate,
			seats: input.seats,
			transmission: input.transmission,
			fuel: input.fuel,
			dailyRate: input.dailyRate,
			status: input.status,
			utilization: input.utilization,
			imageUrl: input.imageUrl || null
		})
		.where(eq(vehicles.code, code))
		.returning();
	return row ? toVehicle(row) : undefined;
}

/** Vehicles that still have bookings can't be removed (FK constraint). */
export async function deleteVehicle(code: string): Promise<{ deleted: boolean; reason?: string }> {
	const db = getDb();
	const [vehicle] = await db.select({ id: vehicles.id }).from(vehicles).where(eq(vehicles.code, code)).limit(1);
	if (!vehicle) return { deleted: false, reason: 'Vehicle not found.' };

	const existing = await db
		.select({ id: bookings.id })
		.from(bookings)
		.where(eq(bookings.vehicleId, vehicle.id))
		.limit(1);
	if (existing.length > 0) {
		return { deleted: false, reason: 'Vehicle has bookings and cannot be removed.' };
	}

	await db.delete(vehicles).where(eq(vehicles.code, code));
	return { deleted: true };
}

/** Vehicles of a given type that have no blocking booking overlapping [from, to]. */
export async function availableVehicles(type: string, from: string, to: string): Promise<Vehicle[]> {
	const db = getDb();
	const rows = await db.select().from(vehicles).orderBy(asc(vehicles.code));
	const clash = await db
		.select({ vehicleId: bookings.vehicleId })
		.from(bookings)
		.where(
			and(inArray(bookings.status, BLOCKING), lt(bookings.startDate, to), gt(bookings.endDate, from))
		);
	const busy = new Set(clash.map((c) => c.vehicleId));
	return rows
		.filter((v) => (type === 'Any vehicle' || v.type === type) && !busy.has(v.id))
		.map(toVehicle);
}

export async function updateBookingStatus(
	reference: string,
	status: BookingStatus
): Promise<Booking | undefined> {
	const db = getDb();
	const [row] = await db
		.update(bookings)
		.set({ status })
		.where(eq(bookings.reference, reference))
		.returning();
	if (!row) return undefined;
	await syncVehicleStatus(row.vehicleId);
	const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.id, row.vehicleId)).limit(1);
	return toBooking(row, vehicle);
}

export type CustomerWithBookings = Customer & { history: Booking[] };

/** Customers derived from booking records, newest spenders first. */
export async function listCustomers(): Promise<CustomerWithBookings[]> {
	const db = getDb();
	const rows = await db
		.select({ booking: bookings, vehicle: vehicles })
		.from(bookings)
		.innerJoin(vehicles, eq(bookings.vehicleId, vehicles.id))
		.orderBy(asc(bookings.startDate));

	const map = new Map<string, CustomerWithBookings>();
	for (const { booking, vehicle } of rows) {
		const email = booking.customerEmail || 'guest@bookar.local';
		const name = booking.customerName || 'Guest';
		const b = toBooking(booking, vehicle);
		let entry = map.get(email);
		if (!entry) {
			entry = {
				id: email,
				name,
				email,
				phone: '',
				bookings: 0,
				spent: 0,
				joined: b.start,
				tier: 'New',
				history: []
			};
			map.set(email, entry);
		}
		entry.bookings += 1;
		entry.spent += b.total;
		entry.history.push(b);
		if (b.start < entry.joined) entry.joined = b.start;
	}

	const list = [...map.values()];
	for (const c of list) {
		c.tier = c.bookings >= 5 ? 'VIP' : c.bookings >= 2 ? 'Regular' : 'New';
	}
	return list.sort((a, b) => b.spent - a.spent);
}

export function todayISO(): string {
	return new Date().toISOString().slice(0, 10);
}

export type AvailabilityRow = Vehicle & { nextAvailable: string; isFree: boolean };

/** Vehicle availability report: status, daily rate, and next free date. */
export async function vehicleAvailability(): Promise<AvailabilityRow[]> {
	const db = getDb();
	const today = todayISO();
	const rows = await db.select().from(vehicles).orderBy(asc(vehicles.code));
	const active = await db
		.select({ vehicleId: bookings.vehicleId, endDate: bookings.endDate })
		.from(bookings)
		.where(and(inArray(bookings.status, BLOCKING), gte(bookings.endDate, today)));

	const nextByVehicle = new Map<number, string>();
	for (const b of active) {
		const current = nextByVehicle.get(b.vehicleId);
		if (!current || b.endDate > current) nextByVehicle.set(b.vehicleId, b.endDate);
	}

	return rows.map((row) => {
		const next = nextByVehicle.get(row.id);
		return {
			...toVehicle(row),
			nextAvailable: next ?? 'Available now',
			isFree: !next
		};
	});
}

export type SummaryRow = Booking;

/** Booking summary report for a date range (period overlap). */
export async function bookingSummary(from: string, to: string): Promise<SummaryRow[]> {
	const db = getDb();
	const rows = await db
		.select({ booking: bookings, vehicle: vehicles })
		.from(bookings)
		.innerJoin(vehicles, eq(bookings.vehicleId, vehicles.id))
		.where(and(lt(bookings.startDate, to), gt(bookings.endDate, from)))
		.orderBy(asc(bookings.startDate));
	return rows.map(({ booking, vehicle }) => toBooking(booking, vehicle));
}

export type RevenueReport = {
	from: string;
	to: string;
	total: number;
	paidTotal: number;
	bookingCount: number;
	byMonth: { month: string; value: number }[];
};

/** Revenue report: total rental income over a period, grouped by month. */
export async function revenueReport(from: string, to: string): Promise<RevenueReport> {
	const rows = await bookingSummary(from, to);
	const paid = await paidReferences();
	const total = rows.reduce((sum, b) => sum + b.total, 0);
	const paidTotal = rows.filter((b) => paid.has(b.id)).reduce((sum, b) => sum + b.total, 0);

	const months = new Map<string, number>();
	for (const b of rows) {
		const key = b.start.slice(0, 7); // YYYY-MM
		months.set(key, (months.get(key) ?? 0) + b.total);
	}

	return {
		from,
		to,
		total,
		paidTotal,
		bookingCount: rows.length,
		byMonth: [...months.entries()]
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([month, value]) => ({ month, value }))
	};
}

export { toVehicle };
