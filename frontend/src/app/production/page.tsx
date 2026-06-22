'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import MolarNav from '@/components/molar-nav';
import { LoadingState, ErrorState, EmptyState } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { Factory, CheckCircle2, Circle, Clock, ChevronDown, ChevronUp } from 'lucide-react';

interface Stage { id: string; stageName: string; status: string; technicianName: string; startedAt: string | null; completedAt: string | null; }
interface ProdOrder { id: string; orderNumber: string; prostheticType: string; priority: string; patientName: string; dueDate: string | null; dentist: { fullName: string }; stages: Stage[]; }

const typeLabels: Record<string, string> = {
  crown: 'Kron', bridge: 'Köprü', denture: 'Protez', implant: 'İmplant',
  veneer: 'Veneer', inlay_onlay: 'İnley/Onley', night_guard: 'Gece Plağı',
};

export default function ProductionPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<ProdOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) { router.replace('/login'); return; }
    if (user) loadProduction();
  }, [user, authLoading, router]);

  const loadProduction = async () => {
    try { setLoading(true); setOrders(await api.production.list() as ProdOrder[]); } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Yüklenemedi'); } finally { setLoading(false); }
  };

  const updateStage = async (stageId: string, status: string) => {
    setUpdating(stageId);
    try {
      await api.production.updateStage(stageId, { status });
      loadProduction();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Güncellenemedi');
    } finally {
      setUpdating(null);
    }
  };

  const stageIcon = (status: string) => {
    if (status === 'completed') return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
    if (status === 'in_progress') return <Clock className="w-4 h-4 text-amber-500 animate-pulse" />;
    return <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600" />;
  };

  const progress = (stages: Stage[]) => {
    const completed = stages.filter((s) => s.status === 'completed').length;
    return Math.round((completed / stages.length) * 100);
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen lg:pl-64">
      <MolarNav />
      <main className="p-6 lg:p-8 pt-20 lg:pt-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>Üretim Takibi</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Aktif siparişlerin üretim aşamalarını izleyin</p>
        </div>

        {loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={loadProduction} />}
        {!loading && !error && orders.length === 0 && <EmptyState title="Aktif üretim yok" description="Tüm siparişler teslim edilmiş görünüyor" icon={Factory} />}

        {!loading && orders.length > 0 && (
          <div className="space-y-3">
            {orders.map((order) => {
              const expanded = expandedId === order.id;
              const pct = progress(order.stages);
              return (
                <div key={order.id} className="card">
                  <button onClick={() => setExpandedId(expanded ? null : order.id)} className="w-full flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{order.orderNumber}</span>
                          <Badge variant="info">{typeLabels[order.prostheticType] || order.prostheticType}</Badge>
                          {order.priority === 'urgent' && <span className="badge-danger">Acil</span>}
                          {order.priority === 'high' && <span className="badge-warning">Yüksek</span>}
                        </div>
                        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                          {order.dentist.fullName} {order.patientName ? `• ${order.patientName}` : ''}
                          {order.dueDate ? ` • Teslim: ${new Date(order.dueDate).toLocaleDateString('tr-TR')}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="hidden sm:flex items-center gap-2 min-w-[140px]">
                        <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>%{pct}</span>
                      </div>
                      {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </div>
                  </button>

                  {expanded && (
                    <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                      <div className="space-y-3">
                        {order.stages.map((stage, idx) => (
                          <div key={stage.id} className="flex items-center gap-4">
                            <div className="flex items-center gap-2 min-w-[40px] justify-center">
                              <div className={`w-0.5 h-6 ${idx === 0 ? 'invisible' : stage.status === 'completed' ? 'bg-emerald-300' : 'bg-slate-200 dark:bg-slate-700'}`} />
                            </div>
                            <div className="flex items-center gap-3 flex-1">
                              {stageIcon(stage.status)}
                              <div className="flex-1">
                                <span className={`text-sm font-medium ${stage.status === 'completed' ? 'line-through opacity-60' : ''}`} style={{ color: 'var(--text-primary)' }}>
                                  {stage.stageName}
                                </span>
                                {stage.technicianName && <span className="text-xs ml-2" style={{ color: 'var(--text-muted)' }}>({stage.technicianName})</span>}
                              </div>
                              {stage.status === 'pending' && (
                                <button
                                  onClick={() => updateStage(stage.id, 'in_progress')}
                                  disabled={updating === stage.id}
                                  className="text-xs px-3 py-1.5 rounded-md bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 font-medium transition-colors"
                                >
                                  Başlat
                                </button>
                              )}
                              {stage.status === 'in_progress' && (
                                <button
                                  onClick={() => updateStage(stage.id, 'completed')}
                                  disabled={updating === stage.id}
                                  className="text-xs px-3 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 font-medium transition-colors"
                                >
                                  Tamamla
                                </button>
                              )}
                              {stage.completedAt && (
                                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                  {new Date(stage.completedAt).toLocaleDateString('tr-TR')}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
