import { eq } from 'drizzle-orm';
import { getDb } from './db';
import { settings } from './schema';

export type Settings = {
	businessName: string;
	email: string;
	phone: string;
	currency: string;
	locations: string;
	emailNotifications: boolean;
};

const DEFAULTS: Settings = {
	businessName: 'Bookar Rentals',
	email: 'support@bookar.io',
	phone: '+62 812 555 0000',
	currency: 'IDR',
	locations: 'Jakarta Pusat, Bandara Soekarno-Hatta, Stasiun Gambir, Bandung, Surabaya',
	emailNotifications: true
};

export async function getSettings(): Promise<Settings> {
	const db = getDb();
	const [row] = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
	if (!row) return DEFAULTS;
	return {
		businessName: row.businessName,
		email: row.email,
		phone: row.phone,
		currency: row.currency,
		locations: row.locations,
		emailNotifications: row.emailNotifications
	};
}

export async function saveSettings(input: Settings): Promise<Settings> {
	const db = getDb();
	const [row] = await db
		.insert(settings)
		.values({ id: 1, ...input })
		.onConflictDoUpdate({ target: settings.id, set: input })
		.returning();
	return {
		businessName: row.businessName,
		email: row.email,
		phone: row.phone,
		currency: row.currency,
		locations: row.locations,
		emailNotifications: row.emailNotifications
	};
}
