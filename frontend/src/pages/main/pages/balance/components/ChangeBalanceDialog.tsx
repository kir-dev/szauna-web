import {type FormEvent, useState} from "react";
import {AlertCircle, Loader2, Wallet} from "lucide-react";
import {Button} from "../../../../../components/ui/button.tsx";
import {Input} from "../../../../../components/ui/input.tsx";
import {Field, FieldLabel} from "../../../../../components/ui/field.tsx";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "../../../../../components/ui/dialog.tsx";
import {getApiErrorMessage} from "../../opening/api/api-error.ts";
import {
    type BalanceHistoryResponse,
    createBalanceChangeApi,
    type ManualBalanceChangeType,
    type UserSummary,
} from "../api/balance-api.ts";
import UserPicker from "./UserPicker.tsx";

interface Props {
    initialUser: UserSummary | null;
    onCreated: (created: BalanceHistoryResponse) => void;
}

export default function ChangeBalanceDialog({initialUser, onCreated}: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [user, setUser] = useState<UserSummary | null>(null);
    const [type, setType] = useState<ManualBalanceChangeType>("DEPOSIT");
    const [amountInput, setAmountInput] = useState("");
    const [message, setMessage] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const openDialog = () => {
        setUser(initialUser);
        setType("DEPOSIT");
        setAmountInput("");
        setMessage("");
        setError(null);
        setIsOpen(true);
    };

    const amount = Number(amountInput);
    const isAmountValid =
        amountInput.trim() !== "" && Number.isInteger(amount) && (type === "DEPOSIT" ? amount > 0 : amount !== 0);
    const newBalance = user && isAmountValid ? user.balance + amount : null;
    const isNegative = newBalance !== null && newBalance < 0;
    const isMessageValid = type === "DEPOSIT" || message.trim() !== "";
    const canSubmit = user !== null && isAmountValid && !isNegative && isMessageValid && !isSaving;

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!canSubmit || !user) return;
        setIsSaving(true);
        setError(null);
        try {
            const created = await createBalanceChangeApi({
                userId: user.publicId,
                type,
                valueChange: amount,
                message: message.trim() || null,
            });
            setIsOpen(false);
            onCreated(created);
        } catch (err) {
            setError(getApiErrorMessage(err, "Nem sikerült módosítani az egyenleget."));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <Button onClick={openDialog}>
                <Wallet className="w-4 h-4"/> Egyenleg módosítása
            </Button>

            <Dialog open={isOpen} onOpenChange={(open) => !isSaving && setIsOpen(open)}>
                <DialogContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>Egyenleg módosítása</DialogTitle>
                            <DialogDescription>
                                A módosítás bekerül a felhasználó előzményei közé, és később nem törölhető.
                            </DialogDescription>
                        </DialogHeader>

                        <Field>
                            <FieldLabel htmlFor="balance-change-user">Felhasználó</FieldLabel>
                            <UserPicker id="balance-change-user" value={user} onChange={setUser} disabled={isSaving}/>
                        </Field>

                        <div className="flex gap-2" role="group" aria-label="Módosítás típusa">
                            <Button
                                type="button"
                                size="sm"
                                variant={type === "DEPOSIT" ? "default" : "outline"}
                                aria-pressed={type === "DEPOSIT"}
                                disabled={isSaving}
                                onClick={() => setType("DEPOSIT")}
                            >
                                Befizetés
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant={type === "ADJUSTMENT" ? "default" : "outline"}
                                aria-pressed={type === "ADJUSTMENT"}
                                disabled={isSaving}
                                onClick={() => setType("ADJUSTMENT")}
                            >
                                Korrekció
                            </Button>
                        </div>

                        <Field>
                            <FieldLabel htmlFor="balance-change-amount">
                                {type === "DEPOSIT" ? "Összeg (JMF)" : "Változás (JMF), levonáshoz negatív szám"}
                            </FieldLabel>
                            <Input
                                id="balance-change-amount"
                                type="number"
                                step={1}
                                min={type === "DEPOSIT" ? 1 : undefined}
                                value={amountInput}
                                disabled={isSaving}
                                onChange={(e) => setAmountInput(e.target.value)}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="balance-change-message">
                                {type === "DEPOSIT" ? "Megjegyzés (opcionális)" : "Indoklás"}
                            </FieldLabel>
                            <Input
                                id="balance-change-message"
                                value={message}
                                maxLength={255}
                                disabled={isSaving}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                        </Field>

                        {user && (
                            <div className="flex items-center justify-between rounded-xl border border-purple-200 dark:border-purple-500/30 bg-purple-50 dark:bg-purple-500/10 px-4 py-3 text-sm">
                                <span>Jelenlegi: <strong>{user.balance.toLocaleString("hu-HU")} JMF</strong></span>
                                {newBalance !== null && (
                                    <span className={isNegative ? "text-rose-700 dark:text-rose-400" : ""}>
                                        Új: <strong>{newBalance.toLocaleString("hu-HU")} JMF</strong>
                                    </span>
                                )}
                            </div>
                        )}

                        {(error || isNegative) && (
                            <div role="alert" className="flex items-start gap-2 text-sm text-rose-700 dark:text-rose-400">
                                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0"/>
                                {error ?? "Az egyenleg nem lehet negatív."}
                            </div>
                        )}

                        <DialogFooter>
                            <Button type="button" variant="outline" disabled={isSaving} onClick={() => setIsOpen(false)}>
                                Mégse
                            </Button>
                            <Button type="submit" disabled={!canSubmit}>
                                {isSaving && <Loader2 className="w-4 h-4 animate-spin"/>}
                                Rögzítés
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}