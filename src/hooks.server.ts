import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { getUserFromSession, SESSION_COOKIE } from '#lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = getUserFromSession(event.cookies.get(SESSION_COOKIE));

	const path = event.url.pathname;
	if (path === '/dashboard' || path.startsWith('/dashboard/')) {
		if (!event.locals.user) {
			const to = encodeURIComponent(path + event.url.search);
			throw redirect(303, `/login?redirectTo=${to}`);
		}
		if (event.locals.user.role !== 'admin') {
			throw redirect(303, '/');
		}
	}

	if (path === '/account' || path.startsWith('/account/')) {
		if (!event.locals.user) {
			const to = encodeURIComponent(path + event.url.search);
			throw redirect(303, `/login?redirectTo=${to}`);
		}
	}

	return resolve(event);
};
