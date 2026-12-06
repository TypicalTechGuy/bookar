import { fail } from '@sveltejs/kit';
import { getSettings, saveSettings } from '#lib/server/settings';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { settings: await getSettings() };
};

export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const input = {
			businessName: String(data.get('businessName') ?? '').trim(),
			email: String(data.get('email') ?? '').trim(),
			phone: String(data.get('phone') ?? '').trim(),
			currency: String(data.get('currency') ?? 'IDR'),
			locations: String(data.get('locations') ?? '').trim(),
			emailNotifications: data.get('emailNotifications') === 'on'
		};

		if (!input.businessName || !input.email) {
			return fail(400, { message: 'Business name and support email are required.' });
		}

		await saveSettings(input);
		return { success: 'Settings saved.' };
	}
};
