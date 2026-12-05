import { cn } from "@/lib/utils";

type PageHeaderProps = {
    title: string;
    subtitle?: string;
    eyebrow?: string;
    children?: React.ReactNode;
    className?: string;
};

const PageHeader = ({ title, subtitle, eyebrow, children, className }: PageHeaderProps) => (
    <div className={cn("mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
        <div>
            {eyebrow && (
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-yellow-500">{eyebrow}</p>
            )}
            <h1 className="text-2xl font-bold text-gray-100 md:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1 max-w-2xl text-sm text-gray-500 md:text-base">{subtitle}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </div>
);

export default PageHeader;
