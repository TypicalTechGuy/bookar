import { fail } from '@sveltejs/kit';
import { setPassword } from '#lib/server/auth';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const email = String(data.get('email') ?? '').trim().toLowerCase();
		const password = String(data.get('password') ?? '');

		if (!email || !password) return fail(400, { message: 'Email and a new password are required.' });
		if (password.length < 6) return fail(400, { message: 'Password must be at least 6 characters.' });

		const updated = await setPassword(email, password);
		// Do not reveal whether the email exists.
		return {
			success: updated
				? 'Password updated. You can now sign in.'
				: 'If that email exists, its password has been updated.'
		};
	}
};
