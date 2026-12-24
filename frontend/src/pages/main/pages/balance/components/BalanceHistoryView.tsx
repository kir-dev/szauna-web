import {type ReactNode, useEffect, useState} from "react";
import {AlertCircle, Calendar, Loader2} from "lucide-react";
import {Button} from "../../../../../components/ui/button.tsx";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "../../../../../components/ui/pagination.tsx";
import {Field, FieldLabel} from "../../../../../components/ui/field.tsx";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../../../../../components/ui/select.tsx";
import {getApiErrorMessage} from "../../opening/api/api-error.ts";
import type {
    BalanceChangeType,
    BalanceHistoryResponse,
    GetAllBalanceHistoryParams,
    Page,
} from "../api/balance-api.ts";

const TYPE_FILTERS = ["ALL", "DEPOSIT", "CHARGE", "ADJUSTMENT"] as const;
type TypeFilter = (typeof TYPE_FILTERS)[number];

const TYPE_LABELS: Record<TypeFilter, string> = {
    ALL: "Összes",
    DEPOSIT: "Befizetés",
    CHARGE: "Terhelés",
    ADJUSTMENT: "Korrekció",
};

const TYPE_STYLES: Record<BalanceChangeType, string> = {
    DEPOSIT: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30",
    CHARGE: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30",
    ADJUSTMENT: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30",
};

interface Props {
    // Stabil referencia legyen (pl. importált API függvény), különben végtelen újratöltés lesz
    fetchPage: (params: GetAllBalanceHistoryParams, signal?: AbortSignal) => Promise<Page<BalanceHistoryResponse>>;
    showUser?: boolean;
    userId?: string;
    reloadKey?: number;
}

export default function BalanceHistoryView({fetchPage, showUser = false, userId, reloadKey = 0}: Props) {
    const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
    const [fromDay, setFromDay] = useState("");
    const [toDay, setToDay] = useState("");
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);

    const [data, setData] = useState<Page<BalanceHistoryResponse> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [retryKey, setRetryKey] = useState(0);

    useEffect(() => {
        setPage(0);
    }, [userId]);

    useEffect(() => {
        const controller = new AbortController();
        setIsLoading(true);
        setError(null);

        fetchPage(
            {
                userId,
                type: typeFilter === "ALL" ? undefined : typeFilter,
                from: fromDay ? dayStart(fromDay) : undefined,
                to: toDay ? nextDayStart(toDay) : undefined,
                page,
                size: pageSize,
            },
            controller.signal
        )
            .then((result) => {
                if (!controller.signal.aborted) setData(result);
            })
            .catch((err) => {
                if (controller.signal.aborted) return;
                setError(getApiErrorMessage(err, "Nem sikerült betölteni az egyenleg-előzményeket."));
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false);
            });

        return () => controller.abort();
    }, [fetchPage, userId, typeFilter, fromDay, toDay, page, pageSize, reloadKey, retryKey]);

    const entries = data?.content ?? [];
    const totalPages = data?.totalPages ?? 0;

    return (
        <div className="space-y-6">
            {/* Szűrősáv */}
            <div
                className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50 dark:bg-[#0e1015] border border-slate-200 dark:border-slate-800/80 p-3 rounded-xl">
                <div
                    className="flex items-center gap-1 bg-white dark:bg-[#070709] p-1 rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
                    {TYPE_FILTERS.map((type) => (
                        <Button
                            key={type}
                            variant={typeFilter === type ? "default" : "ghost"}
                            size="sm"
                            onClick={() => {
                                setTypeFilter(type);
                                setPage(0);
                            }}
                        >
                            {TYPE_LABELS[type]}
                        </Button>
                    ))}
                </div>

                <div
                    className="flex items-center gap-2 text-xs bg-white dark:bg-[#070709] border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0"/>
                    <input
                        type="date"
                        aria-label="Kezdő dátum"
                        value={fromDay}
                        max={toDay || undefined}
                        onChange={(e) => {
                            setFromDay(e.target.value);
                            setPage(0);
                        }}
                        className="bg-transparent focus:outline-none text-slate-700 dark:text-slate-200 w-full"
                    />
                    <span className="text-slate-400">–</span>
                    <input
                        type="date"
                        aria-label="Záró dátum"
                        value={toDay}
                        min={fromDay || undefined}
                        onChange={(e) => {
                            setToDay(e.target.value);
                            setPage(0);
                        }}
                        className="bg-transparent focus:outline-none text-slate-700 dark:text-slate-200 w-full"
                    />
                </div>
            </div>

            {error && (
                <div role="alert"
                     className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0"/>
                    <span className="flex-1">{error}</span>
                    <Button variant="ghost" size="sm" onClick={() => setRetryKey((k) => k + 1)}>Újrapróbálás</Button>
                </div>
            )}

            {isLoading && !data && (
                <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin"/> Előzmények betöltése...
                </div>
            )}

            {!isLoading && data && entries.length === 0 && (
                <div
                    className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
                    Nincs a szűrésnek megfelelő tranzakció.
                </div>
            )}

            {entries.length > 0 && (
                <div
                    className={`bg-white dark:bg-[#0e1015] border border-slate-200 dark:border-slate-800/90 rounded-xl shadow-sm overflow-hidden transition-opacity ${isLoading ? "opacity-60" : ""}`}>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#090b0e] text-left">
                                <Th>Időpont</Th>
                                {showUser && <Th>Felhasználó</Th>}
                                <Th>Típus</Th>
                                <Th>Megjegyzés</Th>
                                <Th className="text-right">Változás</Th>
                                <Th className="text-right">Új egyenleg</Th>
                                <Th>Rögzítette</Th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                            {entries.map((entry) => (
                                <tr key={entry.publicId}
                                    className="transition hover:bg-slate-50/70 dark:hover:bg-[#121419]">
                                    <td className="px-4 py-3 whitespace-nowrap text-slate-500 dark:text-slate-400">
                                        {formatDateTime(entry.createdAt)}
                                    </td>
                                    {showUser && (
                                        <td className="px-4 py-3">
                                            <div
                                                className="font-semibold whitespace-nowrap">{entry.user.displayName}</div>
                                            <div
                                                className="text-xs text-slate-500 dark:text-slate-400">{entry.user.email}</div>
                                        </td>
                                    )}
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <span
                                            className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${TYPE_STYLES[entry.type]}`}>
                                            {TYPE_LABELS[entry.type]}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 min-w-[180px] max-w-sm break-words">
                                        {entry.message && <div>{entry.message}</div>}
                                        {entry.booking && (
                                            <div className="text-xs text-slate-500 dark:text-slate-400">
                                                Foglalás: {entry.booking.typeName}, {formatDateTime(entry.booking.intervalStart)} – {formatTime(entry.booking.intervalEnd)}                                            </div>
                                        )}
                                        {!entry.message && !entry.booking && "–"}
                                    </td>
                                    <td className={`px-4 py-3 text-right whitespace-nowrap font-semibold ${
                                        entry.valueChange < 0
                                            ? "text-rose-700 dark:text-rose-400"
                                            : "text-emerald-700 dark:text-emerald-400"
                                    }`}>
                                        {formatChange(entry.valueChange)} <span
                                        className="text-xs font-normal">JMF</span>
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap font-medium">
                                        {entry.balanceAfter.toLocaleString("hu-HU")} <span
                                        className="text-xs text-slate-500">JMF</span>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-slate-500 dark:text-slate-400">
                                        {entry.createdBy.displayName}
                                    </td>
                                </tr>
                            ))}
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
                        <FieldLabel htmlFor="balance-rows-per-page" className="flex justify-end">Sorok
                            oldalanként:</FieldLabel>
                        <Select
                            value={String(pageSize)}
                            onValueChange={(v) => {
                                setPageSize(Number(v));
                                setPage(0);
                            }}
                        >
                            <SelectTrigger id="balance-rows-per-page"><SelectValue/></SelectTrigger>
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

function Th({children, className = ""}: { children: ReactNode; className?: string }) {
    return (
        <th className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap ${className}`}>
            {children}
        </th>
    );
}

// ---------- Segédfüggvények ----------

// A createdAt Instant, ezért a helyi napot UTC időponttá alakítjuk
function dayStart(day: string) {
    return new Date(`${day}T00:00:00`).toISOString();
}

function nextDayStart(day: string) {
    const date = new Date(`${day}T00:00:00`);
    date.setDate(date.getDate() + 1);
    return date.toISOString();
}

function formatChange(value: number) {
    const sign = value > 0 ? "+" : value < 0 ? "−" : "";
    return `${sign}${Math.abs(value).toLocaleString("hu-HU")}`;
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
function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString("hu-HU", {hour: "2-digit", minute: "2-digit"});
}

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