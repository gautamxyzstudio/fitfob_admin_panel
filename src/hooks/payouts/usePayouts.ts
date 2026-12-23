import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAdminPayoutTransactionsApi } from "../../api/payouts/payoutsApi";
import type { AdminPayoutQueryParams } from "../../api/payouts/payouts.types";

/**
 * React Query hook for admin payout transactions history.
 */
export function useAdminPayoutTransactions(params?: AdminPayoutQueryParams) {
  const query = useQuery({
    queryKey: [
      "adminPayoutTransactions",
      params?.page ?? 1,
      params?.pageSize ?? 20,
      params?.search ?? "",
    ],
    queryFn: () => getAdminPayoutTransactionsApi(params),
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    transactions: query.data?.results ?? [],
    pagination: query.data?.pagination ?? {
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 20,
      total: 0,
      pageCount: 1,
    },
    loading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error ? (query.error as Error).message : null,
    refetch: query.refetch,
  };
}
