'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import MolarNav from '@/components/molar-nav';
import { LoadingState, ErrorState, EmptyState } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { FileText, Plus, X, Search } from 'lucide-react';

interface InvoiceRow {
  id: string; invoiceNumber: string; status: string; issueDate: string; dueDate: string | null;
  subtotal: number; taxAmount: number; total: number;
  dentist: { fullName: string; clinicName: string };
  _count: { items: number };
}

const statusLabels: Record<string, string> = { draft: 'Taslak', sent: 'Gönderildi', paid: 'Ödendi', overdue: 'Vadesi Geçti', cancelled: 'İptal' };
const statusVariants: Record<string, 'secondary' | 'info' | 'success' | 'destructive' | 'warning'> = { draft: 'secondary', sent: 'info', paid: 'success', overdue: 'destructive', cancelled: 'warning' };

export default function InvoicesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!authLoading && !user) { router.replace('/login'); return; }
    if (user) loadInvoices();
  }, [user, authLoading, router]);

  const loadInvoices = async () => {
    try { setLoading(true); setInvoices(await api.invoices.list() as InvoiceRow[]); } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Yüklenemedi'); } finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu faturayı silmek istediğinize emin misiniz?')) return;
    try { await api.invoices.delete(id); loadInvoices(); } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Silinemedi'); }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try { await api.invoices.update(id, { status }); loadInvoices(); } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Güncellenemedi'); }
  };

  const filtered = invoices.filter((inv) =>
    inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
    inv.dentist.fullName.toLowerCase().includes(search.toLowerCase())
  );

  if (authLoading) return null;

  return (
    <div className="min-h-screen lg:pl-64">
      <MolarNav />
      <main className="p-6 lg:p-8 pt-20 lg:pt-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>Faturalar</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Fatura ve ödeme takibinizi yönetin</p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {(['draft', 'sent', 'paid', 'overdue'] as const).map((st) => {
            const count = invoices.filter((i) => i.status === st).length;
            const total = invoices.filter((i) => i.status === st).reduce((s, i) => s + i.total, 0);
            return (
              <div key={st} className="stat-card">
                <Badge variant={statusVariants[st]}>{statusLabels[st]}</Badge>
                <p className="text-xl font-bold mt-2" style={{ color: 'var(--text-primary)' }}>{count}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  ₺{total.toLocaleString('tr-TR', { minimumFractionDigits: 0 })}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-9" placeholder="Fatura no veya hekim ara..." />
          </div>
        </div>

        {loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={loadInvoices} />}
        {!loading && !error && filtered.length === 0 && <EmptyState title="Henüz fatura yok" description="Siparişler tamamlandığında fatura oluşturun" icon={FileText} />}

        {!loading && filtered.length > 0 && (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="table-header text-left pb-3 px-3">Fatura No</th>
                  <th className="table-header text-left pb-3 px-3">Hekim</th>
                  <th className="table-header text-left pb-3 px-3">Tarih</th>
                  <th className="table-header text-left pb-3 px-3">Vade</th>
                  <th className="table-header text-right pb-3 px-3">Tutar</th>
                  <th className="table-header text-right pb-3 px-3">KDV</th>
                  <th className="table-header text-right pb-3 px-3">Toplam</th>
                  <th className="table-header text-center pb-3 px-3">Durum</th>
                  <th className="table-header text-right pb-3 px-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv) => (
                  <tr key={inv.id} className="table-row">
                    <td className="py-3 px-3 font-medium" style={{ color: 'var(--text-primary)' }}>{inv.invoiceNumber}</td>
                    <td className="py-3 px-3" style={{ color: 'var(--text-primary)' }}>{inv.dentist.fullName}</td>
                    <td className="py-3 px-3 text-xs" style={{ color: 'var(--text-muted)' }}>{new Date(inv.issueDate).toLocaleDateString('tr-TR')}</td>
                    <td className="py-3 px-3 text-xs" style={{ color: 'var(--text-muted)' }}>{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('tr-TR') : '—'}</td>
                    <td className="py-3 px-3 text-right" style={{ color: 'var(--text-muted)' }}>₺{inv.subtotal.toLocaleString('tr-TR')}</td>
                    <td className="py-3 px-3 text-right text-xs" style={{ color: 'var(--text-muted)' }}>₺{inv.taxAmount.toLocaleString('tr-TR')}</td>
                    <td className="py-3 px-3 text-right font-semibold" style={{ color: 'var(--text-primary)' }}>₺{inv.total.toLocaleString('tr-TR')}</td>
                    <td className="py-3 px-3 text-center">
                      <Badge variant={statusVariants[inv.status] || 'secondary'}>{statusLabels[inv.status] || inv.status}</Badge>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {inv.status === 'draft' && (
                          <button onClick={() => handleStatusUpdate(inv.id, 'sent')} className="text-xs text-blue-600 hover:text-blue-800 font-medium">Gönder</button>
                        )}
                        {inv.status === 'sent' && (
                          <button onClick={() => handleStatusUpdate(inv.id, 'paid')} className="text-xs text-emerald-600 hover:text-emerald-800 font-medium">Ödendi</button>
                        )}
                        <button onClick={() => handleDelete(inv.id)} className="text-xs text-red-400 hover:text-red-600">Sil</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
