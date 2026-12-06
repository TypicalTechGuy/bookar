import { listBookings } from '#lib/server/bookings';
import type { RequestHandler } from './$types';

function toCsv(rows: (string | number)[][]) {
	return rows
		.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
		.join('\r\n');
}

export const GET: RequestHandler = async () => {
	const bookings = await listBookings();
	const rows: (string | number)[][] = [
		['Reference', 'Customer', 'Email', 'Vehicle', 'Category', 'Pickup', 'Dropoff', 'Start', 'End', 'Days', 'Total', 'Status'],
		...bookings.map((b) => [
			b.id, b.customer, b.email, b.vehicle, b.category, b.pickup, b.dropoff, b.start, b.end, b.days, b.total, b.status
		])
	];

	return new Response(toCsv(rows), {
		headers: {
			'content-type': 'text/csv; charset=utf-8',
			'content-disposition': 'attachment; filename="bookings.csv"'
		}
	});
};
