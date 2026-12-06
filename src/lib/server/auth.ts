import { createHmac } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { SESSION_SECRET } from '$app/env/private';
import { getDb } from './db';
import { hashPassword } from './password';
import { users } from './schema';

export type Role = 'customer' | 'admin';

export type SessionUser = {
	id: number;
	name: string;
	email: string;
	role: Role;
};

export { hashPassword, verifyPassword } from './password';

function sign(payload: string): string {
	return createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
}

/** Signed, self-contained session token: base64url(JSON) + "." + HMAC. */
export function serializeSession(user: SessionUser): string {
	const payload = Buffer.from(JSON.stringify(user)).toString('base64url');
	return `${payload}.${sign(payload)}`;
}

export function getUserFromSession(token: string | undefined | null): SessionUser | null {
	if (!token) return null;
	const [payload, signature] = token.split('.');
	if (!payload || !signature || sign(payload) !== signature) return null;
	try {
		return JSON.parse(Buffer.from(payload, 'base64url').toString()) as SessionUser;
	} catch {
		return null;
	}
}

export async function getUserByEmail(email: string) {
	const db = getDb();
	const [row] = await db.select().from(users).where(eq(users.email, email)).limit(1);
	return row;
}

export async function createUser(input: {
	name: string;
	email: string;
	password: string;
	role?: Role;
}): Promise<SessionUser> {
	const db = getDb();
	const [row] = await db
		.insert(users)
		.values({
			name: input.name,
			email: input.email,
			passwordHash: hashPassword(input.password),
			role: input.role ?? 'customer'
		})
		.returning();
	return { id: row.id, name: row.name, email: row.email, role: row.role as Role };
}

export const SESSION_COOKIE = 'session';

/** Set a new password for an existing account (simulated reset — no email sent). */
export async function setPassword(email: string, password: string): Promise<boolean> {
	const db = getDb();
	const [row] = await db
		.update(users)
		.set({ passwordHash: hashPassword(password) })
		.where(eq(users.email, email))
		.returning();
	return Boolean(row);
}
