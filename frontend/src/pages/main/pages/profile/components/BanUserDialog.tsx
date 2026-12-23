import {useState} from "react";
import {Ban, Loader2} from "lucide-react";
import {Button} from "../../../../../components/ui/button.tsx";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "../../../../../components/ui/dialog.tsx";
import {Field, FieldLabel} from "../../../../../components/ui/field.tsx";
import {Textarea} from "../../../../../components/ui/textarea.tsx";
import type {UserProfileResponse} from "../api/profile-admin-api.ts";

const MAX_REASON = 500;

interface Props {
    user: UserProfileResponse;
    disabled?: boolean;
    onConfirm: (reason: string) => Promise<void>;
}

export function BanUserDialog({user, disabled, onConfirm}: Props) {
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const trimmed = reason.trim();
    const isValid = trimmed.length > 0 && trimmed.length <= MAX_REASON;

    const handleOpenChange = (next: boolean) => {
        if (isSubmitting) return;
        setOpen(next);
        if (!next) {
            setReason("");
            setError(null);
        }
    };

    const handleSubmit = async () => {
        if (!isValid) return;
        setIsSubmitting(true);
        setError(null);
        try {
            await onConfirm(trimmed);
            setOpen(false);
            setReason("");
        } catch {
            setError("Nem sikerült kitiltani a felhasználót.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant="destructive" size="sm" disabled={disabled} title="Felhasználó kitiltása">
                    <Ban className="w-3.5 h-3.5"/> Kitiltás
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Felhasználó kitiltása</DialogTitle>
                    <DialogDescription>
                        <strong className="text-slate-800 dark:text-slate-200">{user.displayName}</strong> nem tud
                        majd foglalni, amíg kézzel fel nem oldod a tiltást.
                    </DialogDescription>
                </DialogHeader>

                <Field>
                    <FieldLabel htmlFor="ban-reason">Indoklás</FieldLabel>
                    <Textarea
                        id="ban-reason"
                        value={reason}
                        maxLength={MAX_REASON}
                        rows={4}
                        placeholder="Pl. többszöri meg nem jelenés foglalás után..."
                        disabled={isSubmitting}
                        onChange={(e) => setReason(e.target.value)}
                    />
                    <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>A felhasználó látni fogja az indoklást a profilján.</span>
                        <span>{reason.length} / {MAX_REASON}</span>
                    </div>
                </Field>

                {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline" disabled={isSubmitting}>Mégse</Button>
                    </DialogClose>
                    <Button variant="destructive" disabled={!isValid || isSubmitting} onClick={handleSubmit}>
                        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin"/>}
                        Kitiltás
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}