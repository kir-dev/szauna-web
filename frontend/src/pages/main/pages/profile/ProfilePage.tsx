import {useEffect, useState} from "react";
import axios from "axios";
import {
    AlertCircle,
    Ban,
    Bell,
    Check,
    Fingerprint,
    Loader2,
    Mail,
    RotateCcw,
    Save,
    ShieldCheck,
    Wallet,
} from "lucide-react";
import {Button} from "../../../../components/ui/button.tsx";
import {Switch} from "../../../../components/ui/switch.tsx";
import {getProfileApi, updateProfileApi, type UserProfileResponse} from "./api/profile-api.ts";
import type {UserRole} from "../opening/OpeningPage.tsx";
import InfoRow from "./components/InfoRow.tsx";
import SectionHeader from "./components/SectionHeader.tsx";
import BanNotice from "./components/BanNotice.tsx";

const ROLE_LABELS: Record<UserRole, string> = {
    USER: "Felhasználó",
    TRAINEE: "Gyakornok",
    SAUNA_MASTER: "Szaunamester",
    ADMIN: "Adminisztrátor",
};

const ROLE_STYLES: Record<UserRole, string> = {
    USER: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/30",
    TRAINEE: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30",
    SAUNA_MASTER: "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/30",
    ADMIN: "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30",
};

export default function ProfilePage() {
    const [profile, setProfile] = useState<UserProfileResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    const [requestReminders, setRequestReminders] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        setIsLoading(true);
        setError(null);

        getProfileApi(controller.signal)
            .then((result) => {
                console.log(result)
                setProfile(result);
                setRequestReminders(result.requestReminders);
            })
            .catch((err) => {
                if (axios.isCancel(err) || err?.name === "AbortError") return;
                setError("Nem sikerült betölteni a profilt.");
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false);
            });

        return () => controller.abort();
    }, [reloadKey]);

    const isDirty = profile !== null && requestReminders !== profile.requestReminders;

    const handleSave = async () => {
        setIsSaving(true);
        setError(null);
        try {
            const updated = await updateProfileApi({requestReminders});
            setProfile(updated);
            setRequestReminders(updated.requestReminders);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch {
            setError("Nem sikerült menteni a beállításokat.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleReset = () => {
        if (profile) setRequestReminders(profile.requestReminders);
    };

    return (
        <div className="w-full space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Profilom</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Fiókadatok, egyenleg és értesítési beállítások.
                </p>
            </div>

            {error && (
                <div role="alert"
                     className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0"/>
                    <span className="flex-1">{error}</span>
                    <Button variant="ghost" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
                        Újrapróbálás
                    </Button>
                </div>
            )}

            {isLoading && !profile && (
                <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin"/> Profil betöltése...
                </div>
            )}

            {profile && (
                <div className={`space-y-6 transition-opacity ${isLoading ? "opacity-60" : ""}`}>
                    {profile.isBanned && <BanNotice profile={profile}/>}

                    {/* Fejléc kártya: avatar, név, szerepkör, egyenleg */}
                    <div
                        className="bg-white dark:bg-[#0e1015] border border-slate-200 dark:border-slate-800/90 rounded-xl shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
                        <div className="flex items-center gap-4 min-w-0">
                            <div
                                className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl bg-sky-100/80 dark:bg-[#0c3b5e]/40 border border-sky-200 dark:border-sky-800/50 flex items-center justify-center text-xl sm:text-2xl font-bold text-sky-900 dark:text-sky-200">
                                {getInitials(profile.displayName)}
                            </div>
                            <div className="min-w-0 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-lg sm:text-xl font-semibold truncate">{profile.displayName}</h2>
                                    <span
                                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border ${ROLE_STYLES[profile.role]}`}>
                                        <ShieldCheck className="w-3 h-3"/>
                                        {ROLE_LABELS[profile.role]}
                                    </span>
                                    {profile.isBanned && (
                                        <span
                                            className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30">
                                            <Ban className="w-3 h-3"/> Kitiltva
                                        </span>
                                    )}
                                </div>
                                <div
                                    className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 truncate">
                                    <Mail className="w-3.5 h-3.5 shrink-0"/>
                                    {profile.email}
                                </div>
                            </div>
                        </div>

                        <div
                            className="flex items-center gap-3 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-purple-50 dark:bg-purple-500/10 px-4 py-3 md:min-w-[200px]">
                            <div
                                className="w-10 h-10 rounded-lg bg-[#7c3aed] text-white flex items-center justify-center shrink-0">
                                <Wallet className="w-5 h-5"/>
                            </div>
                            <div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">Egyenleg</div>
                                <div className="text-lg font-bold whitespace-nowrap">
                                    {profile.balance.toLocaleString("hu-HU")}{" "}
                                    <span className="text-sm font-medium text-purple-700 dark:text-purple-300">JMF</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                        {/* Fiókadatok (csak olvasható) */}
                        <section
                            className="bg-white dark:bg-[#0e1015] border border-slate-200 dark:border-slate-800/90 rounded-xl shadow-sm overflow-hidden">
                            <SectionHeader
                                title="Fiókadatok"
                                right={
                                    <span
                                        className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                        AuthSCH-val szinkronizálva
                                    </span>
                                }
                            />
                            <dl className="divide-y divide-slate-100 dark:divide-slate-800/70">
                                <InfoRow label="Megjelenített név" value={profile.displayName}/>
                                <InfoRow label="E-mail" value={profile.email}/>
                                <InfoRow label="Szerepkör" value={ROLE_LABELS[profile.role]}/>
                                <InfoRow
                                    label="Nyilvános azonosító"
                                    value={profile.publicId ?? "–"}
                                    mono
                                    copyable={!!profile.publicId}
                                    icon={<Fingerprint className="w-3.5 h-3.5"/>}
                                />
                                <InfoRow label="Auth azonosító" value={profile.authSub} mono copyable/>
                            </dl>
                        </section>

                        {/* Beállítások (szerkeszthető) */}
                        <section
                            className="bg-white dark:bg-[#0e1015] border border-slate-200 dark:border-slate-800/90 rounded-xl shadow-sm overflow-hidden flex flex-col">
                            <SectionHeader title="Beállítások"/>

                            <div className="p-4 sm:p-5 flex-1">
                                <label
                                    htmlFor="request-reminders"
                                    className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#090b0e] p-4 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition"
                                >
                                    <div className="flex items-start gap-3">
                                        <div
                                            className="w-9 h-9 rounded-lg bg-sky-100 dark:bg-sky-500/15 text-sky-700 dark:text-sky-400 flex items-center justify-center shrink-0">
                                            <Bell className="w-4 h-4"/>
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold">Emlékeztetők kérése</div>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                                E-mail emlékeztetőt kapsz a foglalt idősávjaid előtt.
                                            </p>
                                        </div>
                                    </div>
                                    <Switch
                                        id="request-reminders"
                                        checked={requestReminders}
                                        disabled={isSaving}
                                        onCheckedChange={setRequestReminders}
                                    />
                                </label>
                            </div>

                            <div
                                className="flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#090b0e] px-4 sm:px-5 py-3">
                                {saved && !isDirty && (
                                    <span
                                        className="mr-auto inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                                        <Check className="w-3.5 h-3.5"/> Mentve
                                    </span>
                                )}
                                <Button variant="ghost" size="sm" disabled={!isDirty || isSaving} onClick={handleReset}>
                                    <RotateCcw className="w-3.5 h-3.5"/> Visszaállítás
                                </Button>
                                <Button size="sm" disabled={!isDirty || isSaving} onClick={handleSave}>
                                    {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin"/> :
                                        <Save className="w-3.5 h-3.5"/>}
                                    Mentés
                                </Button>
                            </div>
                        </section>
                    </div>
                </div>
            )}
        </div>
    );
}

function getInitials(name: string) {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join("") || "?";
}

