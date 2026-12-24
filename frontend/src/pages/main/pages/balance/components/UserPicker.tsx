import {useEffect, useState} from "react";
import {Loader2, Search, X} from "lucide-react";
import {Button} from "../../../../../components/ui/button.tsx";
import {Input} from "../../../../../components/ui/input.tsx";
import {searchUsersApi, type UserSummary} from "../api/balance-api.ts";

interface Props {
    id: string;
    value: UserSummary | null;
    onChange: (user: UserSummary | null) => void;
    disabled?: boolean;
}

export default function UserPicker({id, value, onChange, disabled}: Props) {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [results, setResults] = useState<UserSummary[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        const controller = new AbortController();
        setIsLoading(true);
        setHasError(false);

        const timer = setTimeout(() => {
            searchUsersApi(query, controller.signal)
                .then((users) => {
                    if (!controller.signal.aborted) setResults(users);
                })
                .catch(() => {
                    if (!controller.signal.aborted) setHasError(true);
                })
                .finally(() => {
                    if (!controller.signal.aborted) setIsLoading(false);
                });
        }, 300);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query, isOpen]);

    if (value) {
        return (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070709] pl-3 pr-1 py-1 text-sm">
                <div className="min-w-0 truncate">
                    <span className="font-medium">{value.displayName}</span>
                    <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">{value.email}</span>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    title="Kiválasztás törlése"
                    disabled={disabled}
                    onClick={() => onChange(null)}
                >
                    <X className="w-3.5 h-3.5"/>
                </Button>
            </div>
        );
    }

    return (
        <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
            <Input
                id={id}
                value={query}
                disabled={disabled}
                autoComplete="off"
                placeholder="Keresés név vagy e-mail alapján..."
                className="pl-8 bg-white dark:bg-[#070709]"
                onChange={(e) => {
                    setQuery(e.target.value);
                    setIsOpen(true);
                }}
                onFocus={() => setIsOpen(true)}
                onBlur={() => setIsOpen(false)}
            />
            {isOpen && (
                <div
                    // ne vegye el a fókuszt az inputtól kattintás előtt
                    onMouseDown={(e) => e.preventDefault()}
                    className="absolute z-50 mt-1 w-full max-h-60 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0e1015] shadow-lg p-1"
                >
                    {isLoading ? (
                        <div className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500">
                            <Loader2 className="w-3.5 h-3.5 animate-spin"/> Keresés...
                        </div>
                    ) : hasError ? (
                        <div className="px-3 py-2 text-xs text-rose-700 dark:text-rose-400">Nem sikerült a keresés.</div>
                    ) : results.length === 0 ? (
                        <div className="px-3 py-2 text-xs text-slate-500">Nincs találat.</div>
                    ) : (
                        results.map((user) => (
                            <button
                                key={user.publicId}
                                type="button"
                                className="w-full text-left rounded-md px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                                onClick={() => {
                                    onChange(user);
                                    setQuery("");
                                    setIsOpen(false);
                                }}
                            >
                                <div className="text-sm font-medium">{user.displayName}</div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">{user.email}</div>
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}