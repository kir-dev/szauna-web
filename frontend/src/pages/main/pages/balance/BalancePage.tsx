import {useEffect, useState} from "react";
import {Wallet} from "lucide-react";
import {getMyBalanceHistoryApi} from "./api/balance-api.ts";
import BalanceHistoryView from "./components/BalanceHistoryView.tsx";

export default function BalancePage() {
    const [balance, setBalance] = useState<number | null>(null);

    // Az aktuális egyenleg a legutolsó tranzakció utáni egyenleg
    useEffect(() => {
        const controller = new AbortController();
        getMyBalanceHistoryApi({page: 0, size: 1}, controller.signal)
            .then((result) => {
                if (!controller.signal.aborted) setBalance(result.content[0]?.balanceAfter ?? 0);
            })
            .catch(() => {
                // hiba esetén "–" marad, a lista külön jelzi a hibát
            });
        return () => controller.abort();
    }, []);

    return (
        <div className="w-full space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Egyenlegem</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Befizetések, terhelések és korrekciók időrendben.
                    </p>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-purple-50 dark:bg-purple-500/10 px-4 py-3 sm:min-w-[200px]">
                    <div className="w-10 h-10 rounded-lg bg-[#7c3aed] text-white flex items-center justify-center shrink-0">
                        <Wallet className="w-5 h-5"/>
                    </div>
                    <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Egyenleg</div>
                        <div className="text-lg font-bold whitespace-nowrap">
                            {balance === null ? "–" : balance.toLocaleString("hu-HU")}{" "}
                            <span className="text-sm font-medium text-purple-700 dark:text-purple-300">JMF</span>
                        </div>
                    </div>
                </div>
            </div>

            <BalanceHistoryView fetchPage={getMyBalanceHistoryApi}/>
        </div>
    );
}