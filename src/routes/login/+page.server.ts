import { fail, redirect } from '@sveltejs/kit';
import { getUserByEmail, serializeSession, SESSION_COOKIE, verifyPassword } from '#lib/server/auth';
import type { Actions } from './$types';

export const actions: Actions = {
	login: async ({ request, cookies, url }) => {
		const data = await request.formData();
		const email = String(data.get('email') ?? '').trim().toLowerCase();
		const password = String(data.get('password') ?? '');

		if (!email || !password) {
			return fail(400, { message: 'Email and password are required.', email });
		}

		const user = await getUserByEmail(email);
		if (!user || !verifyPassword(password, user.passwordHash)) {
			return fail(400, { message: 'Invalid email or password.', email });
		}

		const sessionUser = {
			id: user.id,
			name: user.name,
			email: user.email,
			role: user.role as 'customer' | 'admin'
		};
		cookies.set(SESSION_COOKIE, serializeSession(sessionUser), {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			maxAge: 60 * 60 * 24 * 7,
			secure: url.protocol === 'https:'
		});

		const redirectTo = url.searchParams.get('redirectTo');
		throw redirect(303, redirectTo || (sessionUser.role === 'admin' ? '/dashboard' : '/'));
	}
};
