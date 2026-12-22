// import {apiClient} from "../../../../../lib/api-client.ts";

import {apiClient} from "../../../../../lib/api-client.ts";

export type UserRole = "USER" | "TRAINEE" | "SAUNA_MASTER" | "ADMIN";

export interface UserProfileResponse {
    publicId: string;
    authSub: string;
    email: string;
    displayName: string;
    role: UserRole;
    requestReminders: boolean;
    balance: number;
    isBanned: boolean;
    banReason: string | null;
    bannedBy: string | null;
    bannedAt: string | null;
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

export interface GetUsersParams {
    search?: string;   // név vagy e-mail
    role?: UserRole;
    banned?: boolean;
    page?: number;
    size?: number;
    sort?: string;     // pl. "displayName,ASC"
}

export interface BanUserRequest {
    reason: string;
}

// const BASE = "/v1/user";

// ---------- FAKE ADAT ----------
const FIRST_NAMES = ["Anna", "Bence", "Csilla", "Dániel", "Eszter", "Ferenc", "Gergő", "Hanna", "István", "Júlia", "Kristóf", "Lilla", "Máté", "Nóra", "Olivér", "Petra", "Réka", "Szabolcs", "Tamás", "Zsófia"];
const LAST_NAMES = ["Kovács", "Nagy", "Tóth", "Szabó", "Horváth", "Varga", "Kiss", "Molnár", "Németh", "Farkas"];
const ROLE_POOL: UserRole[] = ["USER", "USER", "USER", "USER", "USER", "USER", "TRAINEE", "SAUNA_MASTER", "USER", "ADMIN"];
const BAN_REASONS = ["Többszöri meg nem jelenés foglalás után", "Házirend megsértése", "Szauna eszközeinek rongálása"];

const stripAccents = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

let fakeUsers: UserProfileResponse[] = Array.from({length: 37}, (_, i) => {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 3) % LAST_NAMES.length];
    const role = ROLE_POOL[i % ROLE_POOL.length];
    const isBanned = role === "USER" && i % 7 === 3;
    return {
        publicId: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
        authSub: `authsch|${(1000 + i * 37).toString(16)}`,
        email: `${stripAccents(first).toLowerCase()}.${stripAccents(last).toLowerCase()}${i}@sch.bme.hu`,
        displayName: `${last} ${first}`,
        role,
        requestReminders: i % 3 !== 0,
        balance: (i * 750) % 9000,
        isBanned,
        banReason: isBanned ? BAN_REASONS[i % BAN_REASONS.length] : null,
        bannedBy: isBanned ? "Teszt Admin" : null,
        bannedAt: isBanned ? new Date(Date.UTC(2026, 10, 1 + i, 18, 30)).toISOString() : null,
    };
});

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

function abortIfNeeded(signal?: AbortSignal) {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
}

// ---------- API ----------

export async function getUsersApi(params: GetUsersParams = {}, signal?: AbortSignal): Promise<Page<UserProfileResponse>> {
     const res = await apiClient.get<Page<UserProfileResponse>>("/v1/user/profiles", {
         params: {sort: "displayName,ASC", ...params},
         signal,
     });
     return res.data;

    //await delay(350);
    //abortIfNeeded(signal);
//
    //const page = params.page ?? 0;
    //const size = params.size ?? 25;
    //const q = stripAccents(params.search?.trim().toLowerCase() ?? "");
//
    //const filtered = fakeUsers
    //    .filter((u) => !q || stripAccents(u.displayName.toLowerCase()).includes(q) || u.email.toLowerCase().includes(q))
    //    .filter((u) => !params.role || u.role === params.role)
    //    .filter((u) => params.banned === undefined || u.isBanned === params.banned)
    //    .sort((a, b) => a.displayName.localeCompare(b.displayName, "hu"));
//
    //const totalPages = Math.ceil(filtered.length / size);
    //const content = filtered.slice(page * size, page * size + size);
//
    //return {
    //    content,
    //    totalElements: filtered.length,
    //    totalPages,
    //    size,
    //    number: page,
    //    first: page === 0,
    //    last: page >= totalPages - 1,
    //    numberOfElements: content.length,
    //    empty: content.length === 0,
    //};
}

export async function banUserApi(publicId: string, body: BanUserRequest): Promise<UserProfileResponse> {
    const res = await apiClient.patch<UserProfileResponse>(`/v1/user/profiles/${publicId}/ban`, body);
    return res.data;

    //await delay(400);
    //return updateFake(publicId, {
    //    isBanned: true,
    //    banReason: body.reason,
    //    bannedBy: "Teszt Admin",
    //    bannedAt: new Date().toISOString(),
    //});
}

export async function unbanUserApi(publicId: string): Promise<UserProfileResponse> {
    const res = await apiClient.delete<UserProfileResponse>(`/v1/user/profiles/${publicId}/ban`);
    return res.data;

    //await delay(400);
    //return updateFake(publicId, {isBanned: false, banReason: null, bannedBy: null, bannedAt: null});
}

//function updateFake(publicId: string, patch: Partial<UserProfileResponse>) {
//    const user = fakeUsers.find((u) => u.publicId === publicId);
//    if (!user) throw new Error("A felhasználó nem található.");
//    const updated = {...user, ...patch};
//    fakeUsers = fakeUsers.map((u) => (u.publicId === publicId ? updated : u));
//    return {...updated};
//}