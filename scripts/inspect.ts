import 'dotenv/config';
import Database from 'better-sqlite3';

const file = process.env.DATABASE_FILE ?? './bookar.db';
const db = new Database(file, { readonly: true });

const tables = db
	.prepare(
		"select name from sqlite_master where type='table' and name not like 'sqlite_%' order by name"
	)
	.all()
	.map((r: { name: string }) => r.name);

const table = process.argv[2];

if (table) {
	if (!tables.includes(table)) {
		console.error(`No such table: ${table}. Available: ${tables.join(', ')}`);
		process.exit(1);
	}
	const rows = db.prepare(`select * from "${table}" limit 100`).all();
	console.log(`${table}: ${rows.length} row(s) shown`);
	console.table(rows);
} else {
	for (const t of tables) {
		const { c } = db.prepare(`select count(*) c from "${t}"`).get() as { c: number };
		console.log(`${t.padEnd(10)} ${c} rows`);
	}
	console.log('\nDump a table:  npm run db:inspect -- vehicles');
}

db.close();
