import { bookingSummary, revenueReport, vehicleAvailability } from '#lib/server/admin';
import type { PageServerLoad } from './$types';

function pad(n: number) {
	return String(n).padStart(2, '0');
}
function monthStart() {
	const d = new Date();
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`;
}
function monthEnd() {
	const d = new Date();
	const last = new Date(d.getFullYear(), d.getMonth() + 1, 0);
	return `${last.getFullYear()}-${pad(last.getMonth() + 1)}-${pad(last.getDate())}`;
}

export const load: PageServerLoad = async ({ url }) => {
	const from = url.searchParams.get('from') || monthStart();
	const to = url.searchParams.get('to') || monthEnd();

	const [availability, summary, revenue] = await Promise.all([
		vehicleAvailability(),
		bookingSummary(from, to),
		revenueReport(from, to)
	]);

	return { availability, summary, revenue, from, to };
};
