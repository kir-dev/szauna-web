import {useState} from "react";
import {Button} from "../../../../../components/ui/button.tsx";
import {Check, Copy} from "lucide-react";

export default function InfoRow({label, value, mono, copyable, icon}: {
    label: string;
    value: string;
    mono?: boolean;
    copyable?: boolean;
    icon?: React.ReactNode;
}) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            /* vágólap nem elérhető */
        }
    };

    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 px-4 sm:px-5 py-3">
            <dt className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5 shrink-0">
                {icon}
                {label}
            </dt>
            <dd className="flex items-center gap-1.5 min-w-0">
                <span
                    className={`text-sm font-medium text-slate-800 dark:text-slate-200 truncate ${mono ? "font-mono text-xs" : ""}`}
                    title={value}
                >
                    {value}
                </span>
                {copyable && (
                    <Button variant="ghost" size="icon-sm" title="Másolás" onClick={copy}>
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600"/> : <Copy className="w-3.5 h-3.5"/>}
                    </Button>
                )}
            </dd>
        </div>
    );
}