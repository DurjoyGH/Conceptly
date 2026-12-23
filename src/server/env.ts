import "server-only";
import { z } from "zod";

const optionalString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().optional(),
);

const envSchema = z.object({
  MONGODB_URI: optionalString.refine(
    (uri) => uri === undefined || /^mongodb(\+srv)?:\/\//.test(uri),
    "must start with mongodb:// or mongodb+srv://",
  ),
  MONGODB_DB: optionalString.transform((name) => name ?? "conceptly"),
});

export type ServerEnv = z.infer<typeof envSchema>;

export function readEnv(source: Record<string, string | undefined> = process.env): ServerEnv {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;
  // Report variable names and rules only. Values may contain credentials.
  const problems = result.error.issues.map((issue) => `${issue.path.join(".")} ${issue.message}`);
  throw new Error(`Invalid environment: ${problems.join("; ")}`);
}
