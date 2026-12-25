import { z } from "zod";

const pageSchema = z.coerce.number().int().min(1).max(1000).catch(1);

export const parsePage = (value: unknown) => pageSchema.parse(value);
