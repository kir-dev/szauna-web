import type {UserProfileResponse} from "../api/profile-api.ts";
import BanField from "./BanField.tsx";
import {Ban} from "lucide-react";

export default function BanNotice({profile}: { profile: UserProfileResponse }) {
    return (
        <div role="alert"
             className="rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10 p-4 sm:p-5">
            <div className="flex items-start gap-3">
                <div
                    className="w-9 h-9 rounded-lg bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <Ban className="w-4 h-4"/>
                </div>
                <div className="space-y-2 min-w-0">
                    <div>
                        <div className="text-sm font-semibold text-rose-900 dark:text-rose-300">
                            A fiókod ki van tiltva
                        </div>
                        <p className="text-xs text-rose-800/80 dark:text-rose-300/80 mt-0.5">
                            Amíg a tiltás érvényben van, nem tudsz új foglalást leadni.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <BanField label="Indoklás" value={profile.banReason || "Nincs megadva"}/>
                        <BanField label="Kitiltotta" value={profile.bannedBy || "–"}/>
                        <BanField label="Időpont" value={profile.bannedAt ? formatDateTime(profile.bannedAt) : "–"}/>
                    </div>
                </div>
            </div>
        </div>
    );
}

function formatDateTime(iso: string) {
    return new Date(iso).toLocaleString("hu-HU", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}