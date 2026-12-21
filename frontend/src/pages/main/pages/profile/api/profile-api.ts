import type {UserRole} from "../../opening/OpeningPage.tsx";
import {apiClient} from "../../../../../lib/api-client.ts";

export interface UserProfileResponse {
    publicId: string | null;
    authSub: string;
    email: string;
    displayName: string;
    role: UserRole;
    requestReminders: boolean;
    balance: number;
    isBanned: boolean;
    banReason: string | null;
    bannedBy: string | null;
    bannedAt: string | null; // ISO Instant
}

export interface UpdateUserProfileRequest {
    requestReminders: boolean;
}

export async function getProfileApi(signal?: AbortSignal): Promise<UserProfileResponse> {
    const res = await apiClient.get<UserProfileResponse>("/v1/user/profile", {signal});
    return res.data;
}

export async function updateProfileApi(body: UpdateUserProfileRequest): Promise<UserProfileResponse> {
    const res = await apiClient.patch<UserProfileResponse>("/v1/user/profile", body);
    return res.data;
}