import {Fragment, useEffect, useState} from "react";
import axios from "axios";
import {AlertCircle, Ban, ChevronDown, ChevronUp, Loader2, Search, Users} from "lucide-react";
import {Button} from "../../../../components/ui/button.tsx";
import {Input} from "../../../../components/ui/input.tsx";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "../../../../components/ui/pagination.tsx";
import {Field, FieldLabel} from "../../../../components/ui/field.tsx";
import {Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue} from "../../../../components/ui/select.tsx";
import {useUser} from "../../../../auth/useUser.ts";
import {banUserApi, getUsersApi, type Page, unbanUserApi, type UserProfileResponse, type UserRole} from "./api/profile-admin-api.ts";
import {BanUserDialog} from "./components/BanUserDialog.tsx";
import {UnbanUserDialog} from "./components/UnbanUserDialog.tsx";

// Ezeket a szerepköröket lehet kitiltani (később finomítható)
const BANNABLE_ROLES: UserRole[] = ["USER"];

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

const STATUS_FILTERS = ["ALL", "ACTIVE", "BANNED"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];
const STATUS_FILTER_LABELS: Record<StatusFilter, string> = {
    ALL: "Összes",
    ACTIVE: "Aktív",
    BANNED: "Kitiltott",
};

function getPageNumbers(current: number, total: number): (number | "ellipsis")[] {
    if (total <= 7) return Array.from({length: total}, (_, i) => i);
    const pages: (number | "ellipsis")[] = [0];
    const start = Math.max(1, current - 1);
    const end = Math.min(total - 2, current + 1);
    if (start > 1) pages.push("ellipsis");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < total - 2) pages.push("ellipsis");
    pages.push(total - 1);
    return pages;
}

export default function ProfileManagerPage() {
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);

    const [data, setData] = useState<Page<UserProfileResponse> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const {user: currentUser} = useUser();
    const reload = () => setReloadKey((k) => k + 1);

    // keresés késleltetése, hogy ne menjen kérés minden leütésre
    useEffect(() => {
        const t = setTimeout(() => {
            setSearch(searchInput);
            setPage(0);
        }, 300);
        return () => clearTimeout(t);
    }, [searchInput]);

    useEffect(() => {
        const controller = new AbortController();
        setIsLoading(true);
        setError(null);

        getUsersApi(
            {
                search: search.trim() || undefined,
                role: roleFilter === "ALL" ? undefined : roleFilter,
                banned: statusFilter === "ALL" ? undefined : statusFilter === "BANNED",
                page,
                size: pageSize,
            },
            controller.signal
        )
            .then(setData)
            .catch((err) => {
                if (axios.isCancel(err) || err?.name === "AbortError") return;
                setError("Nem sikerült betölteni a felhasználókat.");
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false);
            });

        return () => controller.abort();
    }, [search, roleFilter, statusFilter, page, pageSize, reloadKey]);

    // Mutáció után: ha van állapotszűrő, a user kieshet a listából -> újratöltés
    const applyUpdatedUser = (updated: UserProfileResponse) => {
        if (statusFilter !== "ALL") {
            if (data && data.content.length === 1 && page > 0) setPage(page - 1);
            else reload();
            return;
        }
        setData((prev) => prev && {
            ...prev,
            content: prev.content.map((u) => (u.publicId === updated.publicId ? updated : u)),
        });
    };

    const handleBan = async (target: UserProfileResponse, reason: string) => {
        applyUpdatedUser(await banUserApi(target.publicId, {reason}));
    };

    const handleUnban = async (target: UserProfileResponse) => {
        applyUpdatedUser(await unbanUserApi(target.publicId));
    };

    const canBan = (target: UserProfileResponse) =>
        BANNABLE_ROLES.includes(target.role) && target.publicId !== currentUser?.publicId;

    const users = data?.content ?? [];
    const totalPages = data?.totalPages ?? 0;

    return (
        <div className="w-full space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Felhasználók kezelése</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Felhasználók keresése, adataik megtekintése és kitiltások kezelése.
                    </p>
                </div>
                {data && (
                    <div className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                        <Users className="w-4 h-4"/>
                        <span><strong className="text-slate-800 dark:text-slate-200">{data.totalElements}</strong> találat</span>
                    </div>
                )}
            </div>

            {/* Szűrősáv */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50 dark:bg-[#0e1015] border border-slate-200 dark:border-slate-800/80 p-3 rounded-xl">
                <div className="flex items-center gap-1 bg-white dark:bg-[#070709] p-1 rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto w-fit">
                    {STATUS_FILTERS.map((st) => (
                        <Button
                            key={st}
                            variant={statusFilter === st ? "default" : "ghost"}
                            size="sm"
                            onClick={() => {
                                setStatusFilter(st);
                                setPage(0);
                            }}
                        >
                            {STATUS_FILTER_LABELS[st]}
                        </Button>
                    ))}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="relative sm:w-72">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
                        <Input
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Keresés név vagy e-mail alapján..."
                            className="pl-8 bg-white dark:bg-[#070709]"
                        />
                    </div>

                    <Select
                        value={roleFilter}
                        onValueChange={(v) => {
                            setRoleFilter(v as UserRole | "ALL");
                            setPage(0);
                        }}
                    >
                        <SelectTrigger className="sm:w-48 bg-white dark:bg-[#070709]">
                            <SelectValue/>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectItem value="ALL">Minden szerepkör</SelectItem>
                                {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                                    <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {error && (
                <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0"/>
                    <span className="flex-1">{error}</span>
                    <Button variant="ghost" size="sm" onClick={reload}>Újrapróbálás</Button>
                </div>
            )}

            {isLoading && !data && (
                <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin"/> Felhasználók betöltése...
                </div>
            )}

            {!isLoading && data && users.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
                    Nincs a szűrésnek megfelelő felhasználó.
                </div>
            )}

            {users.length > 0 && (
                <div className={`bg-white dark:bg-[#0e1015] border border-slate-200 dark:border-slate-800/90 rounded-xl shadow-sm overflow-hidden transition-opacity ${isLoading ? "opacity-60" : ""}`}>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#090b0e] text-left">
                                <Th>Felhasználó</Th>
                                <Th>Szerepkör</Th>
                                <Th className="text-right">Egyenleg</Th>
                                <Th>Állapot</Th>
                                <Th className="text-right">Műveletek</Th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                            {users.map((u) => {
                                const isExpanded = expandedId === u.publicId;
                                const isSelf = u.publicId === currentUser?.publicId;
                                return (
                                    <Fragment key={u.publicId}>
                                        <tr className={`transition hover:bg-slate-50/70 dark:hover:bg-[#121419] ${u.isBanned ? "bg-rose-50/40 dark:bg-rose-500/[0.04]" : ""}`}>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className={`w-9 h-9 shrink-0 rounded-lg border flex items-center justify-center text-xs font-bold ${
                                                        u.isBanned
                                                            ? "bg-rose-100 border-rose-200 text-rose-800 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-300"
                                                            : "bg-sky-100/80 border-sky-200 text-sky-900 dark:bg-[#0c3b5e]/40 dark:border-sky-800/50 dark:text-sky-200"
                                                    }`}>
                                                        {getInitials(u.displayName)}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="font-semibold truncate">
                                                            {u.displayName}
                                                            {isSelf && <span className="ml-1.5 text-xs font-normal text-slate-500">(te)</span>}
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{u.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${ROLE_STYLES[u.role]}`}>
                                                    {ROLE_LABELS[u.role]}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap font-medium">
                                                {u.balance.toLocaleString("hu-HU")} <span className="text-xs text-slate-500">JMF</span>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {u.isBanned ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30">
                                                        <Ban className="w-3 h-3"/> Kitiltva
                                                    </span>
                                                ) : (
                                                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-full border bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30">
                                                        Aktív
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-2">
                                                    {u.isBanned ? (
                                                        <UnbanUserDialog user={u} onConfirm={() => handleUnban(u)}/>
                                                    ) : (
                                                        <BanUserDialog
                                                            user={u}
                                                            disabled={!canBan(u)}
                                                            onConfirm={(reason) => handleBan(u, reason)}
                                                        />
                                                    )}
                                                    <Button
                                                        variant="secondary"
                                                        size="sm"
                                                        aria-expanded={isExpanded}
                                                        title="Részletek"
                                                        onClick={() => setExpandedId(isExpanded ? null : u.publicId)}
                                                    >
                                                        {isExpanded ? <ChevronUp className="w-4 h-4"/> : <ChevronDown className="w-4 h-4"/>}
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>

                                        {isExpanded && (
                                            <tr className="bg-slate-50/70 dark:bg-[#090b0e]">
                                                <td colSpan={5} className="px-4 py-4">
                                                    <UserDetails user={u}/>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {data && totalPages > 0 && (
                <div className="flex gap-4 flex-col">
                    {totalPages > 1 && (
                        <Pagination>
                            <PaginationContent>
                                <PaginationItem>
                                    <PaginationPrevious
                                        text="Előző"
                                        href="#"
                                        aria-disabled={data.first}
                                        className={data.first ? "pointer-events-none opacity-50" : ""}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            if (!data.first) setPage(page - 1);
                                        }}
                                    />
                                </PaginationItem>
                                {getPageNumbers(page, totalPages).map((p, idx) =>
                                    p === "ellipsis" ? (
                                        <PaginationItem key={`ellipsis-${idx}`}><PaginationEllipsis/></PaginationItem>
                                    ) : (
                                        <PaginationItem key={p}>
                                            <PaginationLink
                                                href="#"
                                                isActive={p === page}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setPage(p);
                                                }}
                                            >
                                                {p + 1}
                                            </PaginationLink>
                                        </PaginationItem>
                                    )
                                )}
                                <PaginationItem>
                                    <PaginationNext
                                        text="Következő"
                                        href="#"
                                        aria-disabled={data.last}
                                        className={data.last ? "pointer-events-none opacity-50" : ""}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            if (!data.last) setPage(page + 1);
                                        }}
                                    />
                                </PaginationItem>
                            </PaginationContent>
                        </Pagination>
                    )}

                    <Field orientation="horizontal" className="flex justify-end gap-2">
                        <FieldLabel htmlFor="users-rows-per-page" className="flex justify-end">Sorok oldalanként:</FieldLabel>
                        <Select
                            value={String(pageSize)}
                            onValueChange={(v) => {
                                setPageSize(Number(v));
                                setPage(0);
                            }}
                        >
                            <SelectTrigger id="users-rows-per-page"><SelectValue/></SelectTrigger>
                            <SelectContent align="start">
                                <SelectGroup>
                                    {[10, 25, 50, 100].map((n) => (
                                        <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </Field>
                </div>
            )}
        </div>
    );
}

// ---------- Alkomponensek ----------

function Th({children, className = ""}: { children: React.ReactNode; className?: string }) {
    return (
        <th className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap ${className}`}>
            {children}
        </th>
    );
}

function UserDetails({user}: { user: UserProfileResponse }) {
    return (
        <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <DetailBox label="Nyilvános azonosító" value={user.publicId} mono/>
                <DetailBox label="Auth azonosító" value={user.authSub} mono/>
                <DetailBox label="Egyenleg" value={`${user.balance.toLocaleString("hu-HU")} JMF`}/>
                <DetailBox label="Emlékeztetők" value={user.requestReminders ? "Bekapcsolva" : "Kikapcsolva"}/>
            </div>

            {user.isBanned && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10 p-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800 dark:text-rose-300 mb-2">
                        <Ban className="w-3.5 h-3.5"/> Tiltás részletei
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <BanField label="Indoklás" value={user.banReason || "Nincs megadva"}/>
                        <BanField label="Kitiltotta" value={user.bannedBy || "–"}/>
                        <BanField label="Időpont" value={user.bannedAt ? formatDateTime(user.bannedAt) : "–"}/>
                    </div>
                </div>
            )}
        </div>
    );
}

function DetailBox({label, value, mono}: { label: string; value: string; mono?: boolean }) {
    return (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0e1015] px-3 py-2 min-w-0">
            <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
            <div className={`font-medium text-slate-800 dark:text-slate-200 truncate ${mono ? "font-mono text-xs" : "text-sm"}`} title={value}>
                {value}
            </div>
        </div>
    );
}

function BanField({label, value}: { label: string; value: string }) {
    return (
        <div className="rounded-lg bg-white/70 dark:bg-[#0e1015]/60 border border-rose-200/70 dark:border-rose-500/20 px-3 py-2">
            <div className="text-rose-700/80 dark:text-rose-400/80">{label}</div>
            <div className="font-medium text-slate-800 dark:text-slate-200 break-words">{value}</div>
        </div>
    );
}

// ---------- Segédfüggvények ----------

function getInitials(name?: string | null) {
    return (name ?? "")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join("") || "?";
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