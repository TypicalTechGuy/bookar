import { fail, redirect } from '@sveltejs/kit';
import { createUser, getUserByEmail, serializeSession, SESSION_COOKIE } from '#lib/server/auth';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, cookies, url }) => {
		const data = await request.formData();
		const name = String(data.get('name') ?? '').trim();
		const email = String(data.get('email') ?? '').trim().toLowerCase();
		const password = String(data.get('password') ?? '');
		const confirm = String(data.get('confirm') ?? '');
		const values = { name, email };

		if (!name || !email || !password) {
			return fail(400, { message: 'Name, email and password are required.', ...values });
		}
		if (password.length < 6) {
			return fail(400, { message: 'Password must be at least 6 characters.', ...values });
		}
		if (password !== confirm) {
			return fail(400, { message: 'Passwords do not match.', ...values });
		}
		if (await getUserByEmail(email)) {
			return fail(400, { message: 'An account with that email already exists.', ...values });
		}

		const user = await createUser({ name, email, password, role: 'customer' });
		cookies.set(SESSION_COOKIE, serializeSession(user), {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			maxAge: 60 * 60 * 24 * 7,
			secure: url.protocol === 'https:'
		});

		throw redirect(303, url.searchParams.get('redirectTo') || '/');
	}
};
