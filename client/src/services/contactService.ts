import api from "./api";

export type ContactCategory =
  | "general"
  | "order_inquiry"
  | "returns_refunds"
  | "product_question"
  | "partnership"
  | "feedback"
  | "other";

export type ContactStatus = "new" | "in_progress" | "resolved" | "archived";

export interface ContactMessageItem {
  _id: string;
  name: string;
  email: string;
  subject: string;
  category: ContactCategory;
  message: string;
  status: ContactStatus;
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmitContactPayload {
  name: string;
  email: string;
  subject: string;
  category: ContactCategory;
  message: string;
  website?: string; // honeypot
}

export interface AdminContactListResponse {
  success: boolean;
  data: ContactMessageItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  statusCounts: Record<ContactStatus, number>;
}

export const contactService = {
  async submitMessage(payload: SubmitContactPayload) {
    const { data } = await api.post("/contact", payload);
    return data;
  },

  async getAdminMessages(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    category?: string;
  }): Promise<AdminContactListResponse> {
    const { data } = await api.get("/contact/admin", { params });
    return data;
  },

  async updateStatus(id: string, status: ContactStatus) {
    const { data } = await api.patch(`/contact/admin/${id}/status`, { status });
    return data;
  },

  async replyToMessage(id: string, reply: string) {
    const { data } = await api.post(`/contact/admin/${id}/reply`, { reply });
    return data;
  },
};
