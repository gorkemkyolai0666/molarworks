'use client';

import { Loader2, AlertCircle, Inbox } from 'lucide-react';

export function LoadingState({ message = 'Yükleniyor...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      </div>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{message}</p>
    </div>
  );
}

export function ErrorState({ message = 'Bir hata oluştu', onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
        <AlertCircle className="w-7 h-7 text-red-500" />
      </div>
      <div className="text-center">
        <p className="font-medium text-red-600 dark:text-red-400">{message}</p>
        {onRetry && (
          <button onClick={onRetry} className="mt-3 btn-primary text-sm">
            Tekrar Dene
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ title = 'Henüz veri yok', description = '', icon: Icon = Inbox }: { title?: string; description?: string; icon?: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
        <Icon className="w-8 h-8 text-slate-400" />
      </div>
      <div className="text-center">
        <p className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>{title}</p>
        {description && <p className="mt-1 text-sm max-w-sm" style={{ color: 'var(--text-muted)' }}>{description}</p>}
      </div>
    </div>
  );
}
