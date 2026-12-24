// import {apiClient} from "../../../../../lib/api-client.ts";

import {apiClient} from "../../../../../lib/api-client.ts";

export type BalanceChangeType = "DEPOSIT" | "CHARGE" | "ADJUSTMENT";
export type ManualBalanceChangeType = Exclude<BalanceChangeType, "CHARGE">;

export interface UserSummary {
    publicId: string;
    displayName: string;
    email: string;
    balance: number;
}

export interface BalanceHistoryResponse {
    publicId: string;
    type: BalanceChangeType;
    valueChange: number; // előjeles
    balanceAfter: number;
    message: string | null;
    createdAt: string;
    user: { publicId: string; displayName: string; email: string };
    createdBy: { publicId: string; displayName: string };
    booking: { publicId: string; typeName: string; intervalStart: string; intervalEnd: string } | null;
}

export interface Page<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    first: boolean;
    last: boolean;
    numberOfElements: number;
    empty: boolean;
}

export interface GetBalanceHistoryParams {
    type?: BalanceChangeType;
    from?: string; // inkluzív
    to?: string;   // exkluzív
    page?: number;
    size?: number;
}

export interface GetAllBalanceHistoryParams extends GetBalanceHistoryParams {
    userId?: string;
}

export interface CreateBalanceChangeRequest {
    userId: string;
    type: ManualBalanceChangeType;
    valueChange: number;
    message: string | null;
}

// const BASE = "/v1/balance-history";

// ---------- FAKE ADAT ----------
const FAKE_NAMES = ["Kovács Anna", "Nagy Bence", "Tóth Csilla", "Szabó Dániel", "Horváth Eszter", "Varga Gergő"];
const FAKE_ADMIN = {publicId: "00000000-0000-4000-8000-000000009999", displayName: "Teszt Admin"};

const stripAccents = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const fakeUsers: UserSummary[] = FAKE_NAMES.map((displayName, i) => ({
    publicId: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
    displayName,
    email: `${stripAccents(displayName).toLowerCase().replace(" ", ".")}@example.com`,
    balance: 0,
}));

let fakeHistory: BalanceHistoryResponse[] = fakeUsers.flatMap((user, ui) =>
    Array.from({length: 18}, (_, i): BalanceHistoryResponse => {
        const type: BalanceChangeType = i % 6 === 0 ? "DEPOSIT" : i % 11 === 10 ? "ADJUSTMENT" : "CHARGE";
        const valueChange = type === "DEPOSIT" ? 5000 : type === "ADJUSTMENT" ? 500 : -750;
        user.balance += valueChange;
        const createdAt = new Date(Date.UTC(2026, 8, 1 + i * 6, 16, ui * 7)).toISOString();
        return {
            publicId: `10000000-0000-4000-8000-${String(ui * 100 + i).padStart(12, "0")}`,
            type,
            valueChange,
            balanceAfter: user.balance,
            message: type === "DEPOSIT" ? "Készpénzes befizetés" : type === "ADJUSTMENT" ? "Téves terhelés javítása" : null,
            createdAt,
            user: {publicId: user.publicId, displayName: user.displayName, email: user.email},
            createdBy: type === "CHARGE"
                ? {publicId: user.publicId, displayName: user.displayName}
                : FAKE_ADMIN,
            booking: type === "CHARGE"
                ? {
                    publicId: `20000000-0000-4000-8000-${String(ui * 100 + i).padStart(12, "0")}`,
                    typeName: "Finn szauna",
                    intervalStart: createdAt,
                    intervalEnd: new Date(Date.UTC(2026, 8, 1 + i * 6, 17, ui * 7)).toISOString(),
                }
                : null,
        };
    })
);

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fakePage(params: GetAllBalanceHistoryParams, signal?: AbortSignal): Promise<Page<BalanceHistoryResponse>> {
    await delay(350);
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

    const {page = 0, size = 25, type, userId, from, to} = params;
    const filtered = fakeHistory
        .filter((h) => !userId || h.user.publicId === userId)
        .filter((h) => !type || h.type === type)
        .filter((h) => !from || new Date(h.createdAt) >= new Date(from))
        .filter((h) => !to || new Date(h.createdAt) < new Date(to))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const totalPages = Math.ceil(filtered.length / size);
    const content = filtered.slice(page * size, page * size + size);
    return {
        content,
        totalElements: filtered.length,
        totalPages,
        size,
        number: page,
        first: page === 0,
        last: page >= totalPages - 1,
        numberOfElements: content.length,
        empty: content.length === 0,
    };
}

// ---------- API ----------

export async function getMyBalanceHistoryApi(
    params: GetBalanceHistoryParams = {},
    signal?: AbortSignal
): Promise<Page<BalanceHistoryResponse>> {
    const res = await apiClient.get<Page<BalanceHistoryResponse>>(`/v1/balance-history/me`, {params, signal});
    return res.data;

    //return fakePage({...params, userId: fakeUsers[0].publicId}, signal);
}

export async function getAllBalanceHistoryApi(
    params: GetAllBalanceHistoryParams = {},
    signal?: AbortSignal
): Promise<Page<BalanceHistoryResponse>> {
    const res = await apiClient.get<Page<BalanceHistoryResponse>>("/v1/balance-history", {params, signal});
    return res.data;

    //return fakePage(params, signal);
}

export async function createBalanceChangeApi(body: CreateBalanceChangeRequest): Promise<BalanceHistoryResponse> {
    const res = await apiClient.post<BalanceHistoryResponse>("/v1/balance-history", body);
    return res.data;

    //await delay(400);
    //const user = fakeUsers.find((u) => u.publicId === body.userId);
    //if (!user) throw new Error("A felhasználó nem található.");
    //if (user.balance + body.valueChange < 0) throw new Error("Az egyenleg nem lehet negatív.");
    //user.balance += body.valueChange;
//
    //const created: BalanceHistoryResponse = {
    //    publicId: crypto.randomUUID(),
    //    type: body.type,
    //    valueChange: body.valueChange,
    //    balanceAfter: user.balance,
    //    message: body.message,
    //    createdAt: new Date().toISOString(),
    //    user: {publicId: user.publicId, displayName: user.displayName, email: user.email},
    //    createdBy: FAKE_ADMIN,
    //    booking: null,
    //};
    //fakeHistory = [created, ...fakeHistory];
    //return created;
}

// A már meglévő felhasználólista végpontot használja
export async function searchUsersApi(search: string, signal?: AbortSignal): Promise<UserSummary[]> {
    const res = await apiClient.get<Page<UserSummary>>("/v1/user/profiles", {
        params: {search: search.trim() || undefined, page: 0, size: 8, sort: "displayName,ASC"},
        signal,
    });
    return res.data.content;

    //await delay(200);
    //if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    //const q = stripAccents(search.trim().toLowerCase());
    //return fakeUsers
    //    .filter((u) => !q || stripAccents(u.displayName.toLowerCase()).includes(q) || u.email.includes(q))
    //    .map((u) => ({...u}));
}