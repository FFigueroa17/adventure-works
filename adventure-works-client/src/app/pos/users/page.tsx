import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { getUsers, usersKeys } from "./_lib/queries";
import { UsersClient } from "./_components/users-client";

interface UsersPageProps {
  searchParams: {
    search?: string;
    page?: string;
    limit?: string;
  };
}

export default async function UsersPage({ searchParams }: UsersPageProps) {
  const queryClient = new QueryClient();
  const search = searchParams.search;
  const page = searchParams.page ? parseInt(searchParams.page, 10) : 1;
  const limit = searchParams.limit ? parseInt(searchParams.limit, 10) : 10;

  await queryClient.prefetchQuery({
    queryKey: usersKeys.list({ search, page, limit }),
    queryFn: () => getUsers({ search, page, limit }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <UsersClient />
    </HydrationBoundary>
  );
}
