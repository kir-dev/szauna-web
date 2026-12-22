import {Ban, Home, Mail} from "lucide-react";
import {Button} from "../../components/ui/button.tsx";

// TODO: írd át a saját címedre
const CONTACT_EMAIL = "info@example.com";

export default function BanPage() {
    const params = new URLSearchParams(window.location.search);
    console.log(window.location.search, "|", params.get("bannedAt"));
    const reason = params.get("reason")?.trim() || "Nincs megadva";
    const bannedAt = formatDateTime(params.get("bannedAt"));

    return (
        <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-[#070709] text-slate-800 dark:text-slate-200">
            <div className="w-full max-w-md space-y-6 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0e1015] p-6 shadow-sm">
                <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-lg border flex items-center justify-center bg-rose-100 border-rose-200 text-rose-800 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-300">
                        <Ban className="w-6 h-6"/>
                    </div>
                    <h1 className="mt-4 text-2xl font-bold tracking-tight">A fiókod ki van tiltva</h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Jelenleg nem tudsz bejelentkezni az oldalra.
                    </p>
                </div>

                <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10 p-3">
                    <BanField label="Indoklás" value={reason}/>
                    <BanField label="Időpont" value={bannedAt}/>
                </div>

                <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                    A fiókod jogosultságának visszaállításával kapcsolatban keress minket: {" "}
                    <a
                        href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Fiók kitiltása")}`}
                        className="inline-flex items-center gap-1 font-medium text-sky-700 dark:text-sky-400 hover:underline"
                    >
                        <Mail className="w-3.5 h-3.5"/> {CONTACT_EMAIL}
                    </a>
                </p>

                <Button className="w-full" onClick={() => window.location.assign("/")}>
                    <Home className="w-4 h-4"/> Vissza a főoldalra
                </Button>
            </div>
        </main>
    );
}

function BanField({label, value}: { label: string; value: string }) {
    return (
        <div className="rounded-lg bg-white/70 dark:bg-[#0e1015]/60 border border-rose-200/70 dark:border-rose-500/20 px-3 py-2">
            <div className="text-xs text-rose-700/80 dark:text-rose-400/80">{label}</div>
            <div className="text-sm font-medium break-words">{value}</div>
        </div>
    );
}

function formatDateTime(iso: string | null) {
    if (!iso) return "–";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "–";
    return date.toLocaleString("hu-HU", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}