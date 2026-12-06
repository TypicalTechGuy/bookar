import { eq, sql } from 'drizzle-orm';
import type { Booking, Kpi } from '#lib/data';
import { money } from '#lib/data';
import { listVehicles } from './admin';
import { listBookings } from './bookings';
import { getDb } from './db';
import { users } from './schema';

export type OverviewData = {
	kpis: Kpi[];
	revenueByMonth: { month: string; value: number }[];
	topVehicles: { name: string; category: string; bookings: number; revenue: number }[];
	fleet: { status: string; count: number; share: number }[];
	recent: Booking[];
};

function shortMonth(ym: string) {
	return new Date(`${ym}-01`).toLocaleDateString('en-GB', { month: 'short' });
}

export async function getOverview(): Promise<OverviewData> {
	const [bookingList, vehicleList] = await Promise.all([listBookings(), listVehicles()]);
	const db = getDb();
	const [customers] = await db
		.select({ count: sql<number>`count(*)` })
		.from(users)
		.where(eq(users.role, 'customer'));

	const billable = bookingList.filter((b) => b.status !== 'cancelled');
	const totalRevenue = billable.reduce((sum, b) => sum + b.total, 0);
	const activeBookings = bookingList.filter((b) => b.status === 'confirmed' || b.status === 'active').length;
	const utilization = Math.round(
		vehicleList.reduce((sum, v) => sum + v.utilization, 0) / (vehicleList.length || 1)
	);

	const months = new Map<string, number>();
	for (const b of billable) {
		const key = b.start.slice(0, 7);
		months.set(key, (months.get(key) ?? 0) + b.total);
	}
	const revenueByMonth = [...months.entries()]
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([month, value]) => ({ month: shortMonth(month), value }));

	const keys = [...months.keys()].sort();
	let revenueDelta = 0;
	if (keys.length >= 2) {
		const current = months.get(keys[keys.length - 1]) ?? 0;
		const previous = months.get(keys[keys.length - 2]) ?? 0;
		if (previous) revenueDelta = Math.round(((current - previous) / previous) * 1000) / 10;
	}

	const topMap = new Map<string, { name: string; category: string; bookings: number; revenue: number }>();
	for (const b of billable) {
		const entry = topMap.get(b.vehicle) ?? {
			name: b.vehicle,
			category: b.category,
			bookings: 0,
			revenue: 0
		};
		entry.bookings += 1;
		entry.revenue += b.total;
		topMap.set(b.vehicle, entry);
	}
	const topVehicles = [...topMap.values()].sort((a, b) => b.bookings - a.bookings).slice(0, 5);

	const statusCount = new Map<string, number>();
	for (const v of vehicleList) statusCount.set(v.status, (statusCount.get(v.status) ?? 0) + 1);
	const totalVehicles = vehicleList.length || 1;
	const fleet = [...statusCount.entries()].map(([status, count]) => ({
		status,
		count,
		share: Math.round((count / totalVehicles) * 100)
	}));

	const kpis: Kpi[] = [
		{ label: 'Total revenue', value: money(totalRevenue), delta: revenueDelta, hint: 'vs. previous month' },
		{ label: 'Active bookings', value: String(activeBookings), delta: 0, hint: 'confirmed or active' },
		{ label: 'Fleet utilization', value: `${utilization}%`, delta: 0, hint: 'average across fleet' },
		{ label: 'Customers', value: String(customers?.count ?? 0), delta: 0, hint: 'registered customers' }
	];

	return { kpis, revenueByMonth, topVehicles, fleet, recent: bookingList.slice(0, 6) };
}
