import { OrderType } from "@/types/orderType";
import { SweetnessLevel } from "@/types/productType";
import { ApiError, ApiServices } from "./api.service";

type OrderResponse<T> = { success: boolean; data: T };

export interface OrderLineInput {
  productId: number;
  quantity: number;
  sweetness: SweetnessLevel;
}

export function CreateOrder(body: { requestId: string; items: OrderLineInput[]; expectedTotal: number; expectedPromptPayTarget: string; markPaid: boolean; requireReservation: boolean }): Promise<OrderResponse<OrderType>> {
  return ApiServices("POST", "/order", body);
}

export function ReserveOrderQueue(requestId: string): Promise<OrderResponse<{ queueNumber: string }>> {
  return ApiServices("POST", "/order/reserve-queue", { requestId });
}

export function GetOrderQuote(ids: number[]): Promise<OrderResponse<{ products: { id: number; name: string; price: number }[]; promptPayTarget: string }>> {
  return ApiServices("GET", "/order/quote", { ids: ids.join(",") });
}

export function GetOrdersForDate(date: string): Promise<OrderResponse<OrderType[]>> {
  return ApiServices("GET", "/order/history", { date });
}

export function ConfirmOrderPayment(id: number): Promise<OrderResponse<OrderType>> {
  return ApiServices("PATCH", `/order/${id}/payment`);
}


export async function GetCheckoutStatus() {
  const result: OrderResponse<{ ready: boolean }> = await ApiServices("GET", "/order/checkout-status");
  if (result.data?.ready !== true) throw new ApiError(503, "Checkout is unavailable");
}

export function checkoutErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 404) return "API ที่เชื่อมต่อยังไม่รองรับระบบบิล กรุณาตรวจสอบเวอร์ชัน backend";
    if (error.status === 503) return "ฐานข้อมูลยังไม่พร้อม กรุณาตรวจสอบ migration ของระบบบิล";
    if (error.status === 401) return "เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง";
  }
  return "ตรวจสอบระบบชำระเงินไม่ได้ กรุณาลองอีกครั้ง";
}

export type RevenuePeriod = "day" | "week" | "month" | "year" | "all";

export interface RevenueSummary {
  total: number;
  count: number;
  legacyCount: number;
  points: { start: string; total: number; count: number }[];
}

export async function GetRevenue(period: RevenuePeriod): Promise<RevenueSummary> {
  const result: OrderResponse<RevenueSummary> = await ApiServices("GET", "/order/revenue", { period });
  return result.data;
}
