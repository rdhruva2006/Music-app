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
    <div className="flex flex-col items-center justify-center text-center p-8 sm:p-12 bg-slate-50 border border-slate-200 rounded-2xl max-w-lg mx-auto my-8 shadow-sm">
      <div className="p-4 bg-white rounded-full border border-slate-200 text-blue-600 mb-4 shadow-sm">
        <Icon className="h-10 w-10" />
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-500 text-sm mb-6 max-w-md leading-relaxed">{description}</p>
      
      {actionText && actionHref && (
        <Link
          href={actionHref}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2.5 rounded-lg shadow-md shadow-blue-600/20 transition-all hover:scale-[1.02]"
        >
          {actionText}
        </Link>
      )}

      {actionText && onAction && !actionHref && (
        <button
          onClick={onAction}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2.5 rounded-lg shadow-md shadow-blue-600/20 transition-all hover:scale-[1.02]"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
