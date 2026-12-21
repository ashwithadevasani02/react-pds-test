import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>}
        <span aria-hidden="true" className="mt-3 block h-1 w-16 rounded-full bg-linear-to-r from-pink-600 to-orange-400 dark:from-pink-400 dark:to-orange-300" />
      </div>
      {actions}
    </div>
  );
}
