import { useQueryState } from "nuqs";

export function useUsersSearch() {
  const [search, setSearch] = useQueryState("search", {
    defaultValue: "",
    clearOnDefault: true,
  });

  const [page, setPage] = useQueryState("page", {
    defaultValue: "1",
    parse: (value) => {
      const parsed = parseInt(value, 10);
      return isNaN(parsed) || parsed < 1 ? "1" : parsed.toString();
    },
    serialize: (value) => value,
  });

  const [limit, setLimit] = useQueryState("limit", {
    defaultValue: "10",
    parse: (value) => {
      const parsed = parseInt(value, 10);
      return isNaN(parsed) || parsed < 1 ? "10" : parsed.toString();
    },
    serialize: (value) => value,
  });

  return {
    search: search ?? "",
    setSearch,
    page: parseInt(page, 10),
    setPage: (value: number) => setPage(value.toString()),
    limit: parseInt(limit, 10),
    setLimit: (value: number) => setLimit(value.toString()),
  };
}
