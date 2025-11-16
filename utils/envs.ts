import { z } from "zod";

const envSchema = z.object({
  OPENAI_API_KEY: z.string(),
  OPENAI_API_KEY_NAME: z.string(),
  CURRENCY_API_KEY: z.string(),
});

export const envs = envSchema.parse(process.env);
