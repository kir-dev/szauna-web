export default function SectionHeader({title, right}: { title: string; right?: React.ReactNode }) {
    return (
        <div
            className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800/80">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {title}
            </h3>
            {right}
        </div>
    );
}