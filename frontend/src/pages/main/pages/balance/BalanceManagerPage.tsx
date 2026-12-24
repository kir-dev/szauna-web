import {useState} from "react";
import {type BalanceHistoryResponse, getAllBalanceHistoryApi, type UserSummary} from "./api/balance-api.ts";
import BalanceHistoryView from "./components/BalanceHistoryView.tsx";
import ChangeBalanceDialog from "./components/ChangeBalanceDialog.tsx";
import UserPicker from "./components/UserPicker.tsx";

export default function BalanceManagerPage() {
    const [selectedUser, setSelectedUser] = useState<UserSummary | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    const handleCreated = (created: BalanceHistoryResponse) => {
        setSelectedUser((prev) =>
            prev?.publicId === created.user.publicId ? {...prev, balance: created.balanceAfter} : prev
        );
        setReloadKey((k) => k + 1);
    };

    return (
        <div className="w-full space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Egyenlegek kezelése</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Tranzakciók követése, befizetések és korrekciók rögzítése.
                    </p>
                </div>
                <ChangeBalanceDialog initialUser={selectedUser} onCreated={handleCreated}/>
            </div>

            <div className="max-w-md space-y-1.5">
                <label htmlFor="balance-user-filter" className="text-sm font-medium">Szűrés felhasználóra</label>
                <UserPicker id="balance-user-filter" value={selectedUser} onChange={setSelectedUser}/>
            </div>

            <BalanceHistoryView
                fetchPage={getAllBalanceHistoryApi}
                userId={selectedUser?.publicId}
                reloadKey={reloadKey}
                showUser
            />
        </div>
    );
}