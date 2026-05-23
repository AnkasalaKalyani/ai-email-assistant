import { defineConfig } from 'drizzle-kit';

export default defineConfig({
    schema: "./lib/db.ts",
    out: "./drizzle",
    dialect: 'sqlite',          // ← 'dialect' instead of 'driver'
    dbCredentials: {
        url: "email.db",          // ← this stays the same
    },
});