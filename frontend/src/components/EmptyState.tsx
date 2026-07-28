'use client';

import React from 'react';
import Link from 'next/link';
import { Disc, LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  actionHref?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Disc,
  title,
  description,
  actionText,
  actionHref,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 sm:p-12 bg-slate-900/50 border border-slate-800 rounded-2xl max-w-lg mx-auto my-8">
      <div className="p-4 bg-slate-800/80 rounded-full border border-slate-700 text-sky-400 mb-4 shadow-inner">
        <Icon className="h-10 w-10" />
      </div>
      <h3 className="text-xl font-bold text-slate-100 mb-2">{title}</h3>
      <p className="text-slate-400 text-sm mb-6 max-w-md leading-relaxed">{description}</p>
      
      {actionText && actionHref && (
        <Link
          href={actionHref}
          className="bg-sky-600 hover:bg-sky-500 text-white font-medium px-5 py-2.5 rounded-lg shadow-lg shadow-sky-600/20 transition-all hover:scale-[1.02]"
        >
          {actionText}
        </Link>
      )}

      {actionText && onAction && !actionHref && (
        <button
          onClick={onAction}
          className="bg-sky-600 hover:bg-sky-500 text-white font-medium px-5 py-2.5 rounded-lg shadow-lg shadow-sky-600/20 transition-all hover:scale-[1.02]"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
