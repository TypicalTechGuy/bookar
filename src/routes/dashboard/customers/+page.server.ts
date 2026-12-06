import { listCustomers } from '#lib/server/admin';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { customers: await listCustomers() };
};
