import { clientFetch } from "@/lib/dal/client-http";
import { usersResponseSchema } from "./schema";

// Query key factory
export const usersKeys = {
  all: ["users"] as const,
  list: (params?: { search?: string; page?: number; limit?: number }) =>
    [...usersKeys.all, "list", params] as const,
};

export async function getUsers(params?: {
  search?: string;
  page?: number;
  limit?: number;
}) {
  const searchParams = new URLSearchParams();

  if (params?.search) {
    searchParams.set("search", params.search);
  }

  if (params?.page) {
    searchParams.set("page", params.page.toString());
  }

  if (params?.limit) {
    searchParams.set("limit", params.limit.toString());
  }

  const url = searchParams.toString()
    ? `/users?${searchParams.toString()}`
    : "/users";

  const response = await clientFetch(url, {
    method: "GET",
  });

  // Validate response with Zod
  const validated = usersResponseSchema.safeParse(response);

  if (!validated.success) {
    throw new Error("Oops! Something went wrong, please try again later.");
  }

  return validated.data;
}
