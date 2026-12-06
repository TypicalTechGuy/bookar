import { listCustomers } from '#lib/server/admin';
import type { RequestHandler } from './$types';

function toCsv(rows: (string | number)[][]) {
	return rows
		.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
		.join('\r\n');
}

export const GET: RequestHandler = async () => {
	const customers = await listCustomers();
	const rows: (string | number)[][] = [
		['Name', 'Email', 'Bookings', 'Spent', 'Joined', 'Tier'],
		...customers.map((c) => [c.name, c.email, c.bookings, c.spent, c.joined, c.tier])
	];

	return new Response(toCsv(rows), {
		headers: {
			'content-type': 'text/csv; charset=utf-8',
			'content-disposition': 'attachment; filename="customers.csv"'
		}
	});
};
