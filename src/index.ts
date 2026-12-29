import { Hono } from "hono";
import { z } from "zod";
import { pg } from "./db/db";

const app = new Hono();

app.get("/", (c) => {
  return c.text("Hello Hono!");
});
const querySchema = z.object({ name: z.string().nonempty() });
const dataSchema = z.array(
  z.object({ name: z.string().nonempty(), rank: z.float64().positive() }),
);
app.post("/search", async (c) => {
  const query = c.req.query();
  const parsedQuery = querySchema.safeParse(query);
  if (parsedQuery.error) return c.json({ message: "Bad Request" }, 400);
  const res = await pg`SELECT name, ts_rank(search, q) AS rank
                       FROM artist, websearch_to_tsquery('english', ${parsedQuery.data.name}) AS q
                       WHERE search @@ q
                       ORDER BY rank DESC
                       LIMIT 10;`;
  const output = dataSchema.safeParse(res);
  if (output.error) return c.json({ message: "Internal server error" }, 500);
  return c.json(JSON.stringify(output.data), 200);
});
export default app;
