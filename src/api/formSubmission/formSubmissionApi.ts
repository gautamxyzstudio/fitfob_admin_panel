import axios from "axios";
import api from "../apiInstance";
import { EndPoints } from "../endpoints";
import type {
  FormSubmissionItem,
  FormSubmissionsQueryParams,
  FormSubmissionsResponse,
  SubmissionStatus,
} from "./formSubmission.types";

export const getFormSubmissionsApi = async (
  params?: FormSubmissionsQueryParams
): Promise<FormSubmissionsResponse> => {
  try {
    const url = EndPoints.formSubmissions(params);
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error?.message || "Failed to load form submissions");
    }
    throw new Error("An unexpected error occurred");
  }
};

export const getFormSubmissionByIdApi = async (
  id: string | number
): Promise<{ data: FormSubmissionItem }> => {
  try {
    const url = EndPoints.formSubmissionById(id);
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error?.message || "Failed to load submission details");
    }
    throw new Error("An unexpected error occurred");
  }
};

export const updateFormSubmissionStatusApi = async (
  id: string | number,
  status: SubmissionStatus,
  notes?: string
): Promise<{ ok: boolean; data: FormSubmissionItem }> => {
  try {
    const url = EndPoints.updateFormSubmissionStatus(id);
    const response = await api.put(url, { status, notes });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error?.message || "Failed to update submission status");
    }
    throw new Error("An unexpected error occurred");
  }
};

export const markFormSubmissionReadApi = async (
  id: string | number
): Promise<{ ok: boolean; message: string; read_by_admins: any[] }> => {
  try {
    const url = EndPoints.markFormSubmissionRead(id);
    const response = await api.post(url);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error?.message || "Failed to mark as read");
    }
    throw new Error("An unexpected error occurred");
  }
};
