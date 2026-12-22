
import mongoose, { type Model } from "mongoose";

const reservedFields = new Set([
  "_id",
  "__v",
  "id",
  "createdAt",
  "updatedAt",
]);

export function isValidId(id: unknown): id is string {
  return typeof id === "string" && mongoose.isValidObjectId(id);
}

export function getPagination(
  req: { query: Record<string, unknown> },
  defaultLimit: number
) {
  const pageValue = Number(req.query.page);
  const limitValue = Number(req.query.limit);

  const page = Number.isFinite(pageValue)
    ? Math.max(1, Math.floor(pageValue))
    : 1;

  const limit = Number.isFinite(limitValue)
    ? Math.min(100, Math.max(1, Math.floor(limitValue)))
    : defaultLimit;

  return { page, limit };
}

export function getRequestBody(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {};
  }

  return body as Record<string, unknown>;
}

export function sanitizePayload(
  body: unknown,
  allowedFields: string[]
): Record<string, unknown> {
  const data = getRequestBody(body);

  return Object.fromEntries(
    Object.entries(data).filter(
      ([key]) =>
        allowedFields.includes(key) &&
        !reservedFields.has(key) &&
        !key.startsWith("$") &&
        !key.includes(".")
    )
  );
}

export function getAllowedFields(Model: Model<any>): string[] {
  return Object.keys(Model.schema.paths).filter(
    (key) =>
      !reservedFields.has(key) &&
      !key.startsWith("_") &&
      !key.includes(".")
  );
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Request failed";
}
