import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, MapPin, Edit3, CheckCircle2, AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/navigation/PageHeader';
import { StatusCard } from '@/components/shared/StatusCard';
import { ActionButton } from '@/components/ui/ActionButton';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { LoadingSkeleton } from '@/components/shared/FeedbackStates';
import { useToast } from '@/components/ui/ToastNotification';
import { useAuth } from '@/app/AuthContext';
import { serulaService, isUsingDemoMode } from '@/services/serulaService';
import { demoStore } from '@/services/demoStore';
import type { StoreDto } from '@/types/api';

export function OwnerStoresPage() {
  const { session } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [editStore, setEditStore] = useState<StoreDto | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [radiusEdit, setRadiusEdit] = useState(50);

  const storesQuery = useQuery({
    queryKey: ['stores', session?.company],
    queryFn: () => serulaService.getStores(),
  });

  const stores = storesQuery.data ?? [];

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStore || !isUsingDemoMode()) return;
    demoStore.updateStore(editStore.id, { radiusMeters: radiusEdit });
    showToast(`${editStore.name} güncellendi.`, 'success');
    setEditStore(null);
    void queryClient.invalidateQueries({ queryKey: ['stores'] });
  };

  const handleAddStore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !isUsingDemoMode()) return;
    demoStore.addStore({
      id: `STR-${Date.now().toString().slice(-4)}`,
      name: newName.trim(),
      verified: 0,
      address: newAddress.trim() || 'Adres bekleniyor',
      normalHours: '10:00–22:00',
      fridayHours: '13:00–22:00',
      radiusMeters: 50,
      minStaff: 3,
      active: true,
    });
    showToast('Yeni mağaza eklendi (Konum onaysız).', 'success');
    setAddOpen(false);
    setNewName('');
    setNewAddress('');
    void queryClient.invalidateQueries({ queryKey: ['stores'] });
  };

  return (
    <div className="pb-6">
      <PageHeader
        title="Mağaza Yönetimi"
        subtitle={`${stores.length} Mağaza · Sınırsız şube desteği`}
        rightSlot={
          <ActionButton size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Ekle
          </ActionButton>
        }
      />

      <div className="space-y-3 px-4 pt-4">
        {storesQuery.isLoading ? (
          <LoadingSkeleton rows={3} />
        ) : (
          stores.map((st) => (
            <StatusCard
              key={st.id}
              title={st.name}
              badgeText={st.verified === 1 ? 'Konum Doğrulanmış' : 'Konum Onaysız'}
              badgeIcon={
                st.verified === 1 ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )
              }
              tone={st.verified === 1 ? 'success' : 'warning'}
            >
              <div className="space-y-1.5 text-xs">
                <p className="flex items-start gap-1.5 text-[var(--text-secondary)]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{st.address ?? 'Adres girilmedi'}</span>
                </p>
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--bg-app)] p-2.5">
                  <div>
                    <span className="text-[var(--text-secondary)]">Normal Saatler</span>
                    <p className="font-semibold">{st.normalHours ?? '10:00–22:00'}</p>
                  </div>
                  <div>
                    <span className="text-[var(--text-secondary)]">Cuma Saatleri</span>
                    <p className="font-semibold">{st.fridayHours ?? '13:00–22:00'}</p>
                  </div>
                  <div>
                    <span className="text-[var(--text-secondary)]">GPS Yarıçapı</span>
                    <p className="font-semibold">{st.radiusMeters ?? 50} m</p>
                  </div>
                  <div>
                    <span className="text-[var(--text-secondary)]">Min. Kadro</span>
                    <p className="font-semibold">{st.minStaff ?? 3} kişi</p>
                  </div>
                </div>
                {st.ramadanHours && (
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Ramazan Saatleri: {st.ramadanHours}
                  </p>
                )}
              </div>
              <ActionButton
                variant="secondary"
                size="sm"
                fullWidth
                className="mt-3"
                onClick={() => {
                  setEditStore(st);
                  setRadiusEdit(st.radiusMeters ?? 50);
                }}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Mağaza Ayarlarını Düzenle
              </ActionButton>
            </StatusCard>
          ))
        )}
      </div>

      <BottomSheet
        open={editStore !== null}
        onClose={() => setEditStore(null)}
        title={editStore ? `${editStore.name} · Ayarlar` : ''}
      >
        <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
          <label className="block font-semibold">
            GPS Doğrulama Yarıçapı (metre)
            <input
              type="number"
              min={15}
              max={500}
              value={radiusEdit}
              onChange={(e) => setRadiusEdit(Number(e.target.value))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
            />
          </label>
          <p className="text-[var(--text-secondary)]">
            Koordinatlar tahmin edilmez; sahada doğrulama yapılana kadar konum kontrolü kapalı kalır.
          </p>
          <ActionButton type="submit" fullWidth>
            Değişiklikleri Kaydet
          </ActionButton>
        </form>
      </BottomSheet>

      <BottomSheet open={addOpen} onClose={() => setAddOpen(false)} title="Yeni Mağaza Ekle">
        <form onSubmit={handleAddStore} className="space-y-3 text-xs">
          <label className="block font-semibold">
            Mağaza Adı
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Örn: DAHAB Sweifieh"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
            />
          </label>
          <label className="block font-semibold">
            Adres
            <input
              type="text"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="Cadde, AVM, Şehir"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 text-sm"
            />
          </label>
          <ActionButton type="submit" fullWidth>
            Mağaza Oluştur
          </ActionButton>
        </form>
      </BottomSheet>
    </div>
  );
}
