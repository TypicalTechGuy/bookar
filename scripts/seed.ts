import 'dotenv/config';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { bookings, payments, users, vehicles } from '../src/lib/server/schema';
import { hashPassword } from '../src/lib/server/password';
import {
	bookings as bookingSeed,
	customers as customerSeed,
	vehicles as vehicleSeed
} from '../src/lib/data';

const file = process.env.DATABASE_FILE ?? './bookar.db';
const sqlite = new Database(file);
const db = drizzle(sqlite);

async function main() {
	// Child rows first (FK order).
	await db.delete(payments);
	await db.delete(bookings);
	await db.delete(vehicles);
	await db.delete(users);

	// Admin + one user per seeded customer (Bookings.UserID -> Users.UserID).
	await db.insert(users).values({
		name: 'Admin Bookar',
		email: 'admin@bookar.io',
		passwordHash: hashPassword('admin123'),
		role: 'admin'
	});
	const customerRows = await db
		.insert(users)
		.values(
			customerSeed.map((c) => ({
				name: c.name,
				email: c.email,
				passwordHash: hashPassword('customer123'),
				role: 'customer' as const
			}))
		)
		.returning({ id: users.id, email: users.email });
	const userIdByEmail = new Map(customerRows.map((r) => [r.email, r.id]));
	const fallbackUserId = customerRows[0]?.id;

	const insertedVehicles = await db
		.insert(vehicles)
		.values(
			vehicleSeed.map((v) => ({
				code: v.id,
				name: v.name,
				type: v.category,
				model: v.name,
				plate: v.plate,
				seats: v.seats,
				transmission: v.transmission,
				fuel: v.fuel,
				dailyRate: v.rate,
				status: v.status,
				utilization: v.utilization
			}))
		)
		.returning({ id: vehicles.id, code: vehicles.code });

	const idByCode = new Map(insertedVehicles.map((r) => [r.code, r.id]));
	const codeByName = new Map(vehicleSeed.map((v) => [v.name, v.id]));

	await db.insert(bookings).values(
		bookingSeed.map((b) => ({
			reference: b.id,
			userId: userIdByEmail.get(b.email) ?? fallbackUserId,
			vehicleId: idByCode.get(codeByName.get(b.vehicle) ?? '')!,
			startDate: b.start,
			endDate: b.end,
			totalCost: b.total,
			status: b.status,
			pickup: b.pickup,
			dropoff: b.dropoff,
			customerName: b.customer,
			customerEmail: b.email
		}))
	);

	console.log(
		`Seeded ${customerRows.length + 1} users, ${insertedVehicles.length} vehicles, ${bookingSeed.length} bookings into ${file}.`
	);
	console.log('Admin login: admin@bookar.io / admin123');
	console.log('Customer login: e.g. amara.okafor@mail.com / customer123');
	sqlite.close();
}

main().catch((err) => {
	console.error(err);
	sqlite.close();
	process.exit(1);
});
