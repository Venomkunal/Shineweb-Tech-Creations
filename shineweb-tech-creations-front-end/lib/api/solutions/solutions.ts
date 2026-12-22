import type {
  SolutionsApiResponse,
  SolutionsPageData,
} from "@/types/solutions";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000/"
).replace(/\/+$/, "");

export async function getSolutions(
  signal?: AbortSignal
): Promise<SolutionsPageData> {
  const response = await fetch(`${API_BASE_URL}/api/solutions`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to load solutions. HTTP status: ${response.status}`
    );
  }

  const result =
    (await response.json()) as SolutionsApiResponse;

  if (!result.success) {
    throw new Error(
      result.message ?? "Unable to load solutions."
    );
  }

  if (
    !result.data ||
    !Array.isArray(result.data.industries) ||
    !Array.isArray(result.data.capabilities)
  ) {
    throw new Error(
      "Invalid API response. Expected industries and capabilities arrays."
    );
  }

  return result.data;
}