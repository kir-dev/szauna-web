export default function BanField({label, value}: { label: string; value: string }) {
    return (
        <div className="rounded-lg bg-white/70 dark:bg-[#0e1015]/60 border border-rose-200/70 dark:border-rose-500/20 px-3 py-2">
            <div className="text-rose-700/80 dark:text-rose-400/80">{label}</div>
            <div className="font-medium text-slate-800 dark:text-slate-200 break-words">{value}</div>
        </div>
    );
}