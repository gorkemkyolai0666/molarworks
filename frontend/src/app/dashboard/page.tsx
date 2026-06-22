'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import MolarNav from '@/components/molar-nav';
import { LoadingState, ErrorState } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { ClipboardList, Users, Package, FileText, AlertTriangle, CheckCircle2, Clock, TrendingUp } from 'lucide-react';

interface Stats {
  totalOrders: number;
  activeOrders: number;
  readyOrders: number;
  urgentOrders: number;
  totalDentists: number;
  totalMaterials: number;
  lowStockMaterials: number;
  totalInvoices: number;
  unpaidInvoices: number;
  monthlyRevenue: number;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    prostheticType: string;
    status: string;
    priority: string;
    patientName: string;
    dentist: { fullName: string };
    stages: Array<{ stageName: string; status: string }>;
  }>;
  laboratory: { name: string } | null;
}

const statusLabels: Record<string, string> = {
  received: 'Alındı', modeling: 'Modelleme', casting: 'Döküm', porcelain: 'Porselen',
  polishing: 'Cilalama', quality_check: 'Kalite Kontrol', ready: 'Hazır', delivered: 'Teslim Edildi', cancelled: 'İptal',
};

const statusVariants: Record<string, 'info' | 'warning' | 'success' | 'destructive' | 'secondary'> = {
  received: 'info', modeling: 'warning', casting: 'warning', porcelain: 'warning',
  polishing: 'warning', quality_check: 'info', ready: 'success', delivered: 'secondary', cancelled: 'destructive',
};

const priorityLabels: Record<string, string> = { urgent: 'Acil', high: 'Yüksek', normal: 'Normal', low: 'Düşük' };

const typeLabels: Record<string, string> = {
  crown: 'Kron', bridge: 'Köprü', denture: 'Protez', implant: 'İmplant',
  veneer: 'Veneer', inlay_onlay: 'İnley/Onley', night_guard: 'Gece Plağı',
};

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) { router.replace('/login'); return; }
    if (user) loadStats();
  }, [user, authLoading, router]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await api.dashboard.stats() as Stats;
      setStats(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen lg:pl-64">
      <MolarNav />
      <main className="p-6 lg:p-8 pt-20 lg:pt-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {stats?.laboratory ? `${stats.laboratory.name}` : 'Gösterge Paneli'}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Hoş geldiniz, {user?.firstName}. Laboratuvarınızın günlük özeti aşağıda.
          </p>
        </div>

        {loading && <LoadingState message="İstatistikler yükleniyor..." />}
        {error && <ErrorState message={error} onRetry={loadStats} />}

        {stats && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="stat-card">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                    <ClipboardList className="w-5 h-5 text-blue-600" />
                  </div>
                  {stats.urgentOrders > 0 && (
                    <span className="badge-danger flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />{stats.urgentOrders} acil
                    </span>
                  )}
                </div>
                <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{stats.activeOrders}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Aktif Sipariş</p>
              </div>

              <div className="stat-card">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{stats.readyOrders}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Teslime Hazır</p>
              </div>

              <div className="stat-card">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-amber-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{stats.totalDentists}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Diş Hekimi</p>
              </div>

              <div className="stat-card">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(stats.monthlyRevenue)}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Aylık Gelir</p>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-4 mb-8">
              <div className="stat-card flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center">
                  <Package className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{stats.totalMaterials}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Toplam Malzeme</p>
                </div>
                {stats.lowStockMaterials > 0 && (
                  <span className="badge-warning ml-auto">{stats.lowStockMaterials} düşük stok</span>
                )}
              </div>

              <div className="stat-card flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{stats.totalInvoices}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Toplam Fatura</p>
                </div>
                {stats.unpaidInvoices > 0 && (
                  <span className="badge-warning ml-auto">{stats.unpaidInvoices} ödenmemiş</span>
                )}
              </div>

              <div className="stat-card flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{stats.totalOrders}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Toplam Sipariş</p>
                </div>
              </div>
            </div>

            <div className="card">
              <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Son Siparişler</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th className="table-header text-left pb-3 px-2">Sipariş No</th>
                      <th className="table-header text-left pb-3 px-2">Tip</th>
                      <th className="table-header text-left pb-3 px-2">Hekim</th>
                      <th className="table-header text-left pb-3 px-2">Hasta</th>
                      <th className="table-header text-left pb-3 px-2">Durum</th>
                      <th className="table-header text-left pb-3 px-2">Öncelik</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentOrders.map((order) => (
                      <tr key={order.id} className="table-row">
                        <td className="py-3 px-2 font-medium" style={{ color: 'var(--text-primary)' }}>{order.orderNumber}</td>
                        <td className="py-3 px-2" style={{ color: 'var(--text-muted)' }}>{typeLabels[order.prostheticType] || order.prostheticType}</td>
                        <td className="py-3 px-2" style={{ color: 'var(--text-primary)' }}>{order.dentist.fullName}</td>
                        <td className="py-3 px-2" style={{ color: 'var(--text-muted)' }}>{order.patientName || '—'}</td>
                        <td className="py-3 px-2">
                          <Badge variant={statusVariants[order.status] || 'secondary'}>
                            {statusLabels[order.status] || order.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-2">
                          {order.priority === 'urgent' ? (
                            <span className="badge-danger">{priorityLabels[order.priority]}</span>
                          ) : order.priority === 'high' ? (
                            <span className="badge-warning">{priorityLabels[order.priority]}</span>
                          ) : (
                            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{priorityLabels[order.priority] || order.priority}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
