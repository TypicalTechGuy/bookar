import { defineEnvVars } from '@sveltejs/kit/env';

const DEV_SECRET = 'dev-secret-change-me';

export const variables = defineEnvVars({
	/** Path to the SQLite database file. */
	DATABASE_FILE: {
		schema: (value) => value || './bookar.db'
	},

	/** Signs the session cookie. Set a long random value in production. */
	SESSION_SECRET: {
		schema: (value) => value || DEV_SECRET
	}
});
