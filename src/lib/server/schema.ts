import { index, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	email: text('email').notNull().unique(),
	passwordHash: text('password_hash').notNull(),
	role: text('role', { enum: ['customer', 'admin'] }).notNull().default('customer')
});

export const vehicles = sqliteTable('vehicles', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	/** App-facing code (e.g. "V-01"). */
	code: text('code').notNull().unique(),
	name: text('name').notNull(),
	type: text('type').notNull(),
	model: text('model').notNull(),
	plate: text('plate').notNull().unique(),
	seats: integer('seats').notNull().default(5),
	transmission: text('transmission').notNull(),
	fuel: text('fuel').notNull(),
	dailyRate: real('daily_rate').notNull(),
	status: text('status', { enum: ['available', 'rented', 'maintenance'] })
		.notNull()
		.default('available'),
	utilization: integer('utilization').notNull().default(0),
	imageUrl: text('image_url')
});

export const bookings = sqliteTable(
	'bookings',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		/** Human-facing reference (e.g. "BK-1043"). */
		reference: text('reference').notNull().unique(),
		userId: integer('user_id').references(() => users.id),
		vehicleId: integer('vehicle_id')
			.notNull()
			.references(() => vehicles.id),
		startDate: text('start_date').notNull(),
		endDate: text('end_date').notNull(),
		totalCost: real('total_cost').notNull(),
		status: text('status', { enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'] })
			.notNull()
			.default('pending'),
		pickup: text('pickup'),
		dropoff: text('dropoff'),
		customerName: text('customer_name'),
		customerEmail: text('customer_email')
	},
	(t) => [index('bookings_vehicle_dates_idx').on(t.vehicleId, t.startDate, t.endDate)]
);

export const payments = sqliteTable('payments', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	bookingId: integer('booking_id')
		.notNull()
		.references(() => bookings.id),
	amountPaid: real('amount_paid').notNull(),
	paymentDate: text('payment_date'),
	status: text('status', { enum: ['unpaid', 'paid', 'refunded'] })
		.notNull()
		.default('unpaid')
});

export const reviews = sqliteTable('reviews', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	bookingId: integer('booking_id')
		.notNull()
		.references(() => bookings.id),
	vehicleId: integer('vehicle_id')
		.notNull()
		.references(() => vehicles.id),
	userId: integer('user_id').references(() => users.id),
	rating: integer('rating').notNull(),
	comment: text('comment'),
	createdAt: text('created_at').notNull()
});

/** Single-row app settings (id = 1). */
export const settings = sqliteTable('settings', {
	id: integer('id').primaryKey(),
	businessName: text('business_name').notNull(),
	email: text('email').notNull(),
	phone: text('phone').notNull(),
	currency: text('currency').notNull().default('IDR'),
	locations: text('locations').notNull().default(''),
	emailNotifications: integer('email_notifications', { mode: 'boolean' }).notNull().default(true)
});
