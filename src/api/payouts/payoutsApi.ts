import axios from "axios";
import api from "../apiInstance";
import { EndPoints } from "../endpoints";
import type {
  AdminPayoutQueryParams,
  AdminPayoutTransactionsResponse,
} from "./payouts.types";

/**
 * Fetches paginated admin payout transaction history.
 */
export const getAdminPayoutTransactionsApi = async (
  params?: AdminPayoutQueryParams,
): Promise<AdminPayoutTransactionsResponse> => {
  try {
    const url = EndPoints.payoutTransactions(params);
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.error?.message ||
          error.response?.data?.message ||
          "Failed to load payout transactions",
      );
    }
    throw new Error(
      "An unexpected error occurred while loading payout transactions",
    );
  }
};
