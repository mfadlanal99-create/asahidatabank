import type {
  ActivityItem,
  AIQueryResponse,
  Asset,
  BreakdownLog,
  DashboardSummary,
  DocumentItem,
  LoginResponse,
  MaintenanceSchedule,
  PurchaseOrder,
  ReliabilityAnalytics,
  SafetyPermit,
  ShiftHandover,
  SparePart,
  SparePartAdjust,
  UserProfile,
  Vendor,
  WorkOrder,
  WorkOrderComplete,
} from "./types";
import { handleDemoFallback } from "./demoFallback";

const BASE = "";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem("adb_token");
  const headers = new Headers(init?.headers);
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  try {
    const res = await fetch(`${BASE}${url}`, { ...init, headers });
    if ([404, 405, 502, 503].includes(res.status) && url.startsWith("/api/")) {
      return await handleDemoFallback<T>(url, init);
    }
    if (!res.ok) {
      const text = await res.text();
      let msg = text || `Request failed (${res.status})`;
      try {
        const parsed = JSON.parse(text);
        if (parsed?.detail) msg = String(parsed.detail);
      } catch {
        // keep raw text
      }
      throw new Error(msg);
    }
    if (res.status === 204) {
      return undefined as T;
    }
    return res.json() as Promise<T>;
  } catch (err) {
    if (err instanceof TypeError && url.startsWith("/api/")) {
      return await handleDemoFallback<T>(url, init);
    }
    throw err;
  }
}

export const api = {
  login: (username: string, password: string) =>
    request<LoginResponse>("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    }),
  getMe: () => request<UserProfile>("/api/auth/me"),

  getSummary: () => request<DashboardSummary>("/api/dashboard/summary"),

  queryAI: (query: string) =>
    request<AIQueryResponse>("/api/ai/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    }),

  getAssets: (q?: string) =>
    request<Asset[]>(`/api/assets${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  createAsset: (payload: Partial<Asset>) =>
    request<Asset>("/api/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  updateAsset: (id: number, payload: Partial<Asset>) =>
    request<Asset>(`/api/assets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  deleteAsset: (id: number) =>
    request<void>(`/api/assets/${id}`, { method: "DELETE" }),

  getWorkOrders: (q?: string) =>
    request<WorkOrder[]>(`/api/work-orders${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  createWorkOrder: (payload: Partial<WorkOrder>) =>
    request<WorkOrder>("/api/work-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  updateWorkOrder: (id: number, payload: Partial<WorkOrder>) =>
    request<WorkOrder>(`/api/work-orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  completeWorkOrder: (id: number, payload?: WorkOrderComplete) =>
    request<WorkOrder>(`/api/work-orders/${id}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload ?? {}),
    }),
  deleteWorkOrder: (id: number) =>
    request<void>(`/api/work-orders/${id}`, { method: "DELETE" }),

  getParts: (q?: string, lowStock?: boolean) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (lowStock !== undefined) params.set("low_stock", String(lowStock));
    const qs = params.toString();
    return request<SparePart[]>(`/api/parts${qs ? `?${qs}` : ""}`);
  },
  createPart: (payload: Partial<SparePart>) =>
    request<SparePart>("/api/parts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  updatePart: (id: number, payload: Partial<SparePart>) =>
    request<SparePart>(`/api/parts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  adjustPartStock: (id: number, payload: SparePartAdjust) =>
    request<SparePart>(`/api/parts/${id}/adjust`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  deletePart: (id: number) =>
    request<void>(`/api/parts/${id}`, { method: "DELETE" }),

  getVendors: (q?: string) =>
    request<Vendor[]>(`/api/vendors${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  createVendor: (payload: Partial<Vendor>) =>
    request<Vendor>("/api/vendors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  updateVendor: (id: number, payload: Partial<Vendor>) =>
    request<Vendor>(`/api/vendors/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  deleteVendor: (id: number) =>
    request<void>(`/api/vendors/${id}`, { method: "DELETE" }),

  getPurchaseOrders: (q?: string) =>
    request<PurchaseOrder[]>(`/api/purchase-orders${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  createPurchaseOrder: (payload: Partial<PurchaseOrder>) =>
    request<PurchaseOrder>("/api/purchase-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  updatePurchaseOrder: (id: number, payload: Partial<PurchaseOrder>) =>
    request<PurchaseOrder>(`/api/purchase-orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  receivePurchaseOrder: (id: number) =>
    request<PurchaseOrder>(`/api/purchase-orders/${id}/receive`, {
      method: "POST",
    }),
  deletePurchaseOrder: (id: number) =>
    request<void>(`/api/purchase-orders/${id}`, { method: "DELETE" }),

  getActivity: (limit = 20) =>
    request<ActivityItem[]>(`/api/activity?limit=${limit}`),

  getPermits: (q?: string) =>
    request<SafetyPermit[]>(`/api/permits${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  createPermit: (payload: Partial<SafetyPermit>) =>
    request<SafetyPermit>("/api/permits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  clearPermit: (id: number) =>
    request<SafetyPermit>(`/api/permits/${id}/clear`, { method: "POST" }),
  deletePermit: (id: number) =>
    request<void>(`/api/permits/${id}`, { method: "DELETE" }),

  getReliabilityAnalytics: () =>
    request<ReliabilityAnalytics>("/api/analytics/reliability"),

  getHandovers: (shiftCode?: string, status?: string) => {
    const params = new URLSearchParams();
    if (shiftCode) params.set("shift_code", shiftCode);
    if (status) params.set("status", status);
    const qs = params.toString();
    return request<ShiftHandover[]>(`/api/handovers${qs ? `?${qs}` : ""}`);
  },
  createHandover: (payload: Partial<ShiftHandover>) =>
    request<ShiftHandover>("/api/handovers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  acknowledgeHandover: (id: number, incomingLead?: string) =>
    request<ShiftHandover>(`/api/handovers/${id}/acknowledge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(incomingLead ? { incoming_lead: incomingLead } : {}),
    }),
  deleteHandover: (id: number) =>
    request<void>(`/api/handovers/${id}`, { method: "DELETE" }),

  getDocuments: (q?: string) =>
    request<DocumentItem[]>(`/api/documents${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  uploadDocument: (formData: FormData) =>
    request<DocumentItem>("/api/documents", {
      method: "POST",
      body: formData,
    }),
  deleteDocument: (id: number) =>
    request<void>(`/api/documents/${id}`, { method: "DELETE" }),

  getSchedules: () => request<MaintenanceSchedule[]>("/api/schedules"),
  createSchedule: (payload: Partial<MaintenanceSchedule>) =>
    request<MaintenanceSchedule>("/api/schedules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  completeSchedule: (id: number) =>
    request<MaintenanceSchedule>(`/api/schedules/${id}/complete`, { method: "POST" }),
  deleteSchedule: (id: number) =>
    request<void>(`/api/schedules/${id}`, { method: "DELETE" }),

  getBreakdowns: (q?: string) =>
    request<BreakdownLog[]>(`/api/breakdowns${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  createBreakdown: (payload: Partial<BreakdownLog>) =>
    request<BreakdownLog>("/api/breakdowns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  updateBreakdown: (id: number, payload: Partial<BreakdownLog>) =>
    request<BreakdownLog>(`/api/breakdowns/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  deleteBreakdown: (id: number) =>
    request<void>(`/api/breakdowns/${id}`, { method: "DELETE" }),
};
