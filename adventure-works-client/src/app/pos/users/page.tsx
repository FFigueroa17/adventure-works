import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { Suspense } from "react";
import { getUsers, usersKeys } from "./_lib/queries";
import { UsersClient } from "./_components/users-client";
import { Spinner } from "@/components/ui/spinner";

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
      <Suspense
        fallback={
          <div className="flex items-center justify-center p-8">
            <Spinner className="size-6" />
          </div>
        }
      >
        <UsersClient />
      </Suspense>
    </HydrationBoundary>
  );
}
