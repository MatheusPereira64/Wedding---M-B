import giftsData from "../../server/data/gifts.json";
import { weddingData } from "../weddingData";

export type GiftStatus = "available" | "reserved" | "purchased";

export type Gift = {
  id: string;
  category: string;
  title: string;
  description: string;
  price: string;
  url: string;
  image: string;
  status: GiftStatus;
};

export type GiftErrorCode =
  | "unavailable"
  | "forbidden"
  | "already_purchased"
  | "invalid_name"
  | "not_found"
  | "busy"
  | "server_error"
  | "network";

export class GiftApiError extends Error {
  code: GiftErrorCode;
  gift?: Gift;

  constructor(code: GiftErrorCode, gift?: Gift) {
    super(code);
    this.name = "GiftApiError";
    this.code = code;
    this.gift = gift;
  }
}

type ApiResponse = {
  ok: boolean;
  error?: GiftErrorCode;
  gifts?: Gift[];
  gift?: Gift;
  token?: string;
  delivery?: string;
};

/** O endereço do script é público. A variável de ambiente serve para testar localmente. */
const API_URL = import.meta.env.VITE_GIFTS_API_URL?.trim() || weddingData.gifts.apiUrl;

export const isGiftsApiConfigured = Boolean(API_URL);

/** Planilha aberta no Drive. O site só a usa se o script não estiver configurado. */
export const sheetListUrl = (giftsData as { url: string }[])[0]?.url ?? "";

/** A planilha pode ser editada à mão, então só aceita endereços http(s). */
export function safeUrl(value: string) {
  return /^https?:\/\//i.test(value) ? value : "";
}

async function request(init?: RequestInit) {
  let data: ApiResponse;
  try {
    const response = await fetch(API_URL, init);
    data = (await response.json()) as ApiResponse;
  } catch {
    throw new GiftApiError("network");
  }
  if (!data.ok) throw new GiftApiError(data.error ?? "server_error", data.gift);
  return data;
}

function post(body: Record<string, string>) {
  return request({
    method: "POST",
    // text/plain evita o preflight de CORS, que o Apps Script não atende.
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(body),
  });
}

export async function fetchGifts() {
  const data = await request();
  return data.gifts ?? [];
}

export async function reserveGift(id: string, name: string) {
  const data = await post({ action: "reserve", id, name });
  return { gift: data.gift as Gift, token: data.token as string };
}

export async function confirmGift(id: string, token: string) {
  const data = await post({ action: "confirm", id, token });
  return data.gift as Gift;
}

export async function cancelGift(id: string, token: string) {
  const data = await post({ action: "cancel", id, token });
  return data.gift as Gift;
}

/** Endereço de entrega: o script só responde a quem tem o código da reserva. */
export async function fetchDelivery(id: string, token: string) {
  const data = await post({ action: "delivery", id, token });
  return data.delivery ?? "";
}
