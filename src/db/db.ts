import { SQL } from "bun";
import { env } from "../config/env";

export const pg = new SQL(env.DATABASE_URL);
