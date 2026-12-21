import {useState} from "react";
import {Loader2, ShieldCheck} from "lucide-react";
import {Button} from "../../../../../components/ui/button.tsx";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "../../../../../components/ui/alert-dialog.tsx";
import type {UserProfileResponse} from "../api/profile-admin-api.ts";

interface Props {
    user: UserProfileResponse;
    disabled?: boolean;
    onConfirm: () => Promise<void>;
}

export function UnbanUserDialog({user, disabled, onConfirm}: Props) {
    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleConfirm = async () => {
        setIsSubmitting(true);
        setError(null);
        try {
            await onConfirm();
            setOpen(false);
        } catch {
            setError("Nem sikerült feloldani a tiltást.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={(next) => !isSubmitting && (setOpen(next), setError(null))}>
            <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" disabled={disabled} title="Tiltás feloldása">
                    <ShieldCheck className="w-3.5 h-3.5"/> Feloldás
                </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Tiltás feloldása</AlertDialogTitle>
                    <AlertDialogDescription>
                        Biztosan feloldod <strong className="text-slate-800 dark:text-slate-200">{user.displayName}</strong> tiltását?
                        Ezután újra tud foglalni.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {user.banReason && (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090b0e] px-3 py-2 text-xs">
                        <div className="text-slate-500 dark:text-slate-400">Eredeti indoklás</div>
                        <div className="font-medium text-slate-800 dark:text-slate-200">{user.banReason}</div>
                    </div>
                )}

                {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isSubmitting}>Mégse</AlertDialogCancel>
                    {/* sima Button, hogy hiba esetén ne záródjon be automatikusan */}
                    <Button disabled={isSubmitting} onClick={handleConfirm}>
                        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin"/>}
                        Feloldás
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}