import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getFormSubmissionByIdApi,
  getFormSubmissionsApi,
  markFormSubmissionReadApi,
  updateFormSubmissionStatusApi,
} from "../../api/formSubmission/formSubmissionApi";
import type {
  FormSubmissionsQueryParams,
  SubmissionStatus,
} from "../../api/formSubmission/formSubmission.types";

export function useFormSubmissions(params?: FormSubmissionsQueryParams) {
  const query = useQuery({
    queryKey: [
      "formSubmissions",
      params?.category,
      params?.readStatus,
      params?.status,
      params?.source,
      params?.search,
      params?.page,
      params?.pageSize,
      params?.sortBy,
      params?.sortOrder,
    ],
    queryFn: () => getFormSubmissionsApi(params),
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    submissions: query.data?.data ?? [],
    meta: query.data?.meta,
    counts: query.data?.meta?.counts ?? { all: 0, unread: 0, read: 0 },
    pagination: query.data?.meta?.pagination,
    loading: query.isLoading,
  };
}

export function useFormSubmissionDetails(id?: string | number) {
  const query = useQuery({
    queryKey: ["formSubmission", id],
    queryFn: () => getFormSubmissionByIdApi(id!),
    enabled: Boolean(id),
  });

  return {
    ...query,
    submission: query.data?.data,
    loading: query.isLoading,
    refetch: query.refetch,
  };
}

export function useUpdateSubmissionStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
      notes,
    }: {
      id: string | number;
      status: SubmissionStatus;
      notes?: string;
    }) => updateFormSubmissionStatusApi(id, status, notes),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["formSubmissions"] });
      queryClient.invalidateQueries({ queryKey: ["formSubmission", variables.id] });
    },
  });
}

export function useMarkSubmissionRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => markFormSubmissionReadApi(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["formSubmissions"] });
      queryClient.invalidateQueries({ queryKey: ["formSubmission", id] });
    },
  });
}
