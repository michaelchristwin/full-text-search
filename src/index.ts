import { Hono } from "hono";
import { logger } from "hono/logger";
import { z } from "zod";
import { pg } from "./db/db";
import { serveStatic } from "@hono/bun";

const app = new Hono();
app.use(logger());
app.use("/static/*", serveStatic({ root: "./" }));
app.use("/favicon.ico", serveStatic({ path: "./favicon.ico" }));
app.get("/", serveStatic({ path: "./static/index.html" }));
app.get("/search", serveStatic({ path: "./static/search/index.html" }));
const querySchema = z.object({ query: z.string().nonempty() });
const dataSchema = z.array(
  z.object({ name: z.string().nonempty(), rank: z.float64().positive() }),
);
app.get("/api/search", async (c) => {
  const query = c.req.query();
  const parsedQuery = querySchema.safeParse(query);
  if (parsedQuery.error) return c.json({ message: "Bad Request" }, 400);
  const res = await pg`SELECT name, ts_rank(search, q) AS rank
                       FROM artist, websearch_to_tsquery('english', ${parsedQuery.data.query}) AS q
                       WHERE search @@ q
                       ORDER BY rank DESC
                       LIMIT 10;`;
  const output = dataSchema.safeParse(res);
  if (output.error) return c.json({ message: "Internal server error" }, 500);
  return c.json(output.data, 200);
});
export default app;
