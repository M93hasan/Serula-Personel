import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, X, Clock, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { ActionButton } from '@/components/ui/ActionButton';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { EmptyState, LoadingSkeleton } from '@/components/shared/FeedbackStates';
import { useToast } from '@/components/ui/ToastNotification';
import { useAuth } from '@/app/AuthContext';
import { serulaService, isUsingDemoMode } from '@/services/serulaService';
import { demoStore } from '@/services/demoStore';
import { formatDateTR, formatTimeTR, generateIdempotencyKey } from '@/lib/utils';
import type { CorrectionDto } from '@/types/api';

export function ManagerApprovalsPage() {
  const { session } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [confirmTarget, setConfirmTarget] = useState<CorrectionDto | null>(null);
  const [approving, setApproving] = useState(false);

  const storeId = session?.authorizedStores?.[0] ?? 'DAH-MEC';
  const correctionsQuery = useQuery({
    queryKey: ['corrections', storeId],
    queryFn: () => serulaService.getCorrections(storeId),
  });

  const leaves = isUsingDemoMode() ? demoStore.getLeaves() : [];

  const handleApproveCorrection = async () => {
    if (!confirmTarget) return;
    setApproving(true);
    try {
      await serulaService.postApprove(
        { id: confirmTarget.id, revision: demoStore.isPeriodLocked() },
        generateIdempotencyKey(),
      );
      showToast('Düzeltme talebi onaylandı.', 'success');
      setConfirmTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['corrections'] });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Onay işlemi başarısız.', 'error');
    } finally {
      setApproving(false);
    }
  };

  return (
    <div className="pb-6">
      <PageHeader title="Onay Merkezi" subtitle={`${storeId} · Düzeltme ve izin talepleri`} />

      <div className="space-y-4 px-4 pt-4">
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Puantaj ve Çıkış Düzeltmeleri
          </h2>
          {correctionsQuery.isLoading ? (
            <LoadingSkeleton rows={2} />
          ) : (correctionsQuery.data ?? []).length === 0 ? (
            <EmptyState title="Düzeltme talebi yok" />
          ) : (
            (correctionsQuery.data ?? []).map((c) => {
              const isApproved = c.approved_event !== null;
              return (
                <StatusCard
                  key={c.id}
                  title={c.personName ?? c.person}
                  badgeText={isApproved ? 'Onaylandı' : 'Bekliyor'}
                  badgeIcon={
                    isApproved ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )
                  }
                  tone={isApproved ? 'success' : 'warning'}
                >
                  <div className="space-y-1.5 text-xs">
                    <p>
                      <span className="text-[var(--text-secondary)]">Önerilen Saat: </span>
                      <span className="font-semibold">
                        {formatDateTR(c.proposed)} {formatTimeTR(c.proposed)}
                      </span>
                    </p>
                    <p className="text-[var(--text-secondary)]">Gerekçe: {c.reason}</p>
                  </div>
                  {!isApproved && !c.superseded && (
                    <div className="mt-3 flex gap-2">
                      <ActionButton
                        variant="success"
                        size="sm"
                        fullWidth
                        onClick={() => setConfirmTarget(c)}
                      >
                        <Check className="h-4 w-4" />
                        Onayla
                      </ActionButton>
                    </div>
                  )}
                </StatusCard>
              );
            })
          )}
        </section>

        <section className="space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            İzin Talepleri
          </h2>
          {leaves.length === 0 ? (
            <EmptyState title="İzin talebi yok" />
          ) : (
            leaves.map((lv) => (
              <StatusCard
                key={lv.id}
                title={lv.personName}
                badgeText={
                  lv.status === 'approved'
                    ? 'Onaylandı'
                    : lv.status === 'rejected'
                      ? 'Reddedildi'
                      : 'Bekliyor'
                }
                tone={
                  lv.status === 'approved'
                    ? 'success'
                    : lv.status === 'rejected'
                      ? 'error'
                      : 'warning'
                }
              >
                <div className="text-xs space-y-1">
                  <p className="font-semibold">
                    {lv.typeLabel} ({lv.startDate} – {lv.endDate})
                  </p>
                  <p className="text-[var(--text-secondary)]">{lv.reason}</p>
                </div>
                {lv.status === 'pending' && (
                  <div className="mt-3 flex gap-2">
                    <ActionButton
                      variant="success"
                      size="sm"
                      fullWidth
                      onClick={() => {
                        demoStore.updateLeaveStatus(lv.id, 'approved');
                        showToast('İzin talebi onaylandı.', 'success');
                        void queryClient.invalidateQueries({ queryKey: ['leaves'] });
                      }}
                    >
                      <Check className="h-4 w-4" />
                      Onayla
                    </ActionButton>
                    <ActionButton
                      variant="danger"
                      size="sm"
                      fullWidth
                      onClick={() => {
                        demoStore.updateLeaveStatus(lv.id, 'rejected');
                        showToast('İzin talebi reddedildi.', 'info');
                        void queryClient.invalidateQueries({ queryKey: ['leaves'] });
                      }}
                    >
                      <X className="h-4 w-4" />
                      Reddet
                    </ActionButton>
                  </div>
                )}
              </StatusCard>
            ))
          )}
        </section>
      </div>

      <ConfirmationDialog
        open={confirmTarget !== null}
        title="Düzeltme Onayı"
        description={
          confirmTarget
            ? `${confirmTarget.personName ?? confirmTarget.person} için önerilen ${formatDateTR(confirmTarget.proposed)} ${formatTimeTR(confirmTarget.proposed)} kaydını onaylıyor musunuz? Onay puantaja işlenir.`
            : ''
        }
        confirmLabel="Onayla"
        loading={approving}
        onConfirm={() => void handleApproveCorrection()}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
