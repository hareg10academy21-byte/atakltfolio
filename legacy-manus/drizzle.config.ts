import { defineConfig } from "drizzle-kit";

const connectionString = process.env.DATABASE_URL ?? "mysql://USER:PASSWORD@localhost:3306/portfolio";

export default defineConfig({
  schema: "./drizzle/schema.ts",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    url: connectionString,
  },
});
