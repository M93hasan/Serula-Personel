import {
  DEMO_ACCOUNTS,
  DEMO_AUDIT_LOGS,
  DEMO_COMPANIES,
  DEMO_DOCUMENTS,
  DEMO_EVENTS_HISTORY,
  DEMO_INITIAL_CORRECTIONS,
  DEMO_LEAVES,
  DEMO_NOTIFICATIONS,
  DEMO_PAYROLL,
  DEMO_PEOPLE,
  DEMO_SHIFTS,
  DEMO_STORES,
  type DemoAuditLog,
  type DemoCompany,
  type DemoDocumentItem,
  type DemoLeaveRequest,
  type DemoNotification,
  type DemoPayrollRecord,
} from '@/mocks/demoData';
import type {
  ApprovePostBody,
  ApprovePostResponse,
  AttendanceEventDto,
  CorrectionDto,
  CorrectionPostBody,
  CorrectionPostResponse,
  EventPostBody,
  EventPostResponse,
  PersonDto,
  PunchAction,
  SessionResponse,
  ShiftItem,
  StoreDto,
  TimesheetResponse,
  TodayResponse,
} from '@/types/api';
import { ApiClientError } from './apiClient';

export type GpsSimulationMode =
  | 'valid'
  | 'outside'
  | 'low_accuracy'
  | 'stale_fix'
  | 'invalid_fix'
  | 'network_error';

interface IdempotencyRecord {
  path: string;
  body: string;
  response: unknown;
}

class DemoStore {
  private currentSession: SessionResponse | null = null;
  private companies: DemoCompany[] = structuredClone(DEMO_COMPANIES);
  private storesByCompany: Record<string, StoreDto[]> = structuredClone(DEMO_STORES);
  private peopleByCompany: Record<string, PersonDto[]> = structuredClone(DEMO_PEOPLE);
  private corrections: CorrectionDto[] = structuredClone(DEMO_INITIAL_CORRECTIONS);
  private events: AttendanceEventDto[] = structuredClone(DEMO_EVENTS_HISTORY);
  private shifts: ShiftItem[] = structuredClone(DEMO_SHIFTS);
  private leaves: DemoLeaveRequest[] = structuredClone(DEMO_LEAVES);
  private payroll: DemoPayrollRecord[] = structuredClone(DEMO_PAYROLL);
  private notifications: DemoNotification[] = structuredClone(DEMO_NOTIFICATIONS);
  private auditLogs: DemoAuditLog[] = structuredClone(DEMO_AUDIT_LOGS);
  private documents: DemoDocumentItem[] = structuredClone(DEMO_DOCUMENTS);
  private allowedActions: PunchAction[] = ['start'];
  private activeStore: string | null = null;
  private currentState: TodayResponse['currentState'] = 'not_started';
  private actualStartMs: number | null = null;
  private totalBreakMs = 0;
  private breakStartMs: number | null = null;
  private nextSeq = 10;
  private nextCorrectionId = 103;
  private periodLocked = false;
  private idempotencyMap = new Map<string, IdempotencyRecord>();
  private gpsSimulation: GpsSimulationMode = 'valid';

  public isDemoEnabled(): boolean {
    return import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';
  }

  public getGpsSimulation(): GpsSimulationMode {
    return this.gpsSimulation;
  }

  public setGpsSimulation(mode: GpsSimulationMode): void {
    this.gpsSimulation = mode;
  }

  public login(username: string, password: string): SessionResponse {
    const account = DEMO_ACCOUNTS.find(
      (a) => a.username.toLowerCase() === username.trim().toLowerCase() && a.password === password,
    );
    if (!account) {
      throw new ApiClientError('UNAUTHENTICATED', 401, 'E-posta veya şifre hatalı.');
    }
    this.currentSession = structuredClone(account.session);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('serula_demo_session', JSON.stringify(this.currentSession));
    }
    this.allowedActions = ['start'];
    this.activeStore = null;
    this.currentState = 'not_started';
    this.actualStartMs = null;
    this.totalBreakMs = 0;
    this.breakStartMs = null;
    return this.currentSession;
  }

  public switchDemoRole(role: SessionResponse['role'], company = 'cmp_dahab_demo'): SessionResponse {
    const account = DEMO_ACCOUNTS.find(
      (a) => a.session.role === role && a.session.company === company,
    );
    if (!account) {
      throw new ApiClientError('FORBIDDEN', 403);
    }
    this.currentSession = structuredClone(account.session);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('serula_demo_session', JSON.stringify(this.currentSession));
    }
    return this.currentSession;
  }

  public logout(): void {
    this.currentSession = null;
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('serula_demo_session');
    }
  }

  public getSession(): SessionResponse {
    if (!this.currentSession && typeof sessionStorage !== 'undefined') {
      const saved = sessionStorage.getItem('serula_demo_session');
      if (saved) {
        this.currentSession = JSON.parse(saved) as SessionResponse;
      }
    }
    if (!this.currentSession) {
      throw new ApiClientError('UNAUTHENTICATED', 401);
    }
    return this.currentSession;
  }

  public getStores(): StoreDto[] {
    const session = this.getSession();
    const list = this.storesByCompany[session.company] ?? [];
    if (session.role === 'owner') return list;
    const allowed = new Set(session.authorizedStores ?? []);
    return list.filter((s) => allowed.has(s.id));
  }

  public updateStore(storeId: string, patch: Partial<StoreDto>): StoreDto {
    const session = this.getSession();
    if (session.role !== 'owner') throw new ApiClientError('FORBIDDEN', 403);
    const list = this.storesByCompany[session.company] ?? [];
    const idx = list.findIndex((s) => s.id === storeId);
    if (idx === -1) throw new ApiClientError('FORBIDDEN', 403);
    const prev = list[idx];
    const updated = { ...prev, ...patch };
    list[idx] = updated;
    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      company: session.company,
      actorName: session.name ?? session.id,
      actorRole: 'İşletme Sahibi',
      action: 'Mağaza Güncelleme',
      target: updated.name,
      beforeValue: `Yarıçap: ${prev.radiusMeters ?? 50}m`,
      afterValue: `Yarıçap: ${updated.radiusMeters ?? 50}m`,
      timestampMs: Date.now(),
    });
    return updated;
  }

  public addStore(store: StoreDto): StoreDto {
    const session = this.getSession();
    if (session.role !== 'owner') throw new ApiClientError('FORBIDDEN', 403);
    const list = this.storesByCompany[session.company] ?? [];
    list.push(store);
    this.storesByCompany[session.company] = list;
    return store;
  }

  public getPeople(storeId?: string): PersonDto[] {
    const session = this.getSession();
    const list = this.peopleByCompany[session.company] ?? [];
    if (session.role === 'employee') {
      return list.filter((p) => p.id === session.id);
    }
    if (session.role === 'manager') {
      const allowed = new Set(session.authorizedStores ?? []);
      return list.filter(
        (p) =>
          (!storeId || p.storeId === storeId || p.tempStoreId === storeId) &&
          (allowed.has(p.storeId ?? '') || allowed.has(p.tempStoreId ?? '')),
      );
    }
    return storeId ? list.filter((p) => p.storeId === storeId || p.tempStoreId === storeId) : list;
  }

  public getToday(): TodayResponse {
    const session = this.getSession();
    const storeId = session.authorizedStores?.[0] ?? 'DAH-MEC';
    return {
      date: '2026-12-30',
      week: '2026-12-27',
      shifts: [
        {
          id: 'shf_wed',
          store: storeId,
          storeName: this.storesByCompany[session.company]?.find((s) => s.id === storeId)?.name ?? storeId,
          starts: Date.UTC(2026, 11, 30, 7, 0, 0),
          ends: Date.UTC(2026, 11, 30, 15, 0, 0),
          breakMinutes: 45,
          status: 'published',
        },
      ],
      allowed: this.allowedActions,
      activeStore: this.activeStore,
      serverTimeMs: Date.now(),
      actualStartMs: this.actualStartMs,
      totalBreakMs: this.totalBreakMs,
      currentState: this.currentState,
    };
  }

  public postEvent(serializedBody: string, idempotencyKey: string): EventPostResponse {
    const session = this.getSession();
    const scopedKey = `${session.company}:${session.id}:${idempotencyKey}`;
    const existing = this.idempotencyMap.get(scopedKey);
    if (existing) {
      if (existing.path !== '/events' || existing.body !== serializedBody) {
        throw new ApiClientError('KEY_REUSED', 409);
      }
      return existing.response as EventPostResponse;
    }

    const body = JSON.parse(serializedBody) as EventPostBody;
    if (this.periodLocked) throw new ApiClientError('LOCKED', 409);

    if (!this.allowedActions.includes(body.action)) {
      throw new ApiClientError('BAD_SEQUENCE', 409);
    }

    if (body.action === 'start' || body.action === 'end') {
      const store = (this.storesByCompany[session.company] ?? []).find((s) => s.id === body.store);
      if (!store) throw new ApiClientError('FORBIDDEN', 403);
      if (store.verified === 0) throw new ApiClientError('PIN_REQUIRED', 422);

      if (this.gpsSimulation === 'network_error') throw new ApiClientError('NETWORK_ERROR', 0);
      if (this.gpsSimulation === 'invalid_fix' || !body.fix) throw new ApiClientError('INVALID_FIX', 422);
      if (this.gpsSimulation === 'low_accuracy' || body.fix.accuracy > 30) throw new ApiClientError('LOW_ACCURACY', 422);
      if (this.gpsSimulation === 'stale_fix') throw new ApiClientError('STALE_FIX', 422);
      if (this.gpsSimulation === 'outside') throw new ApiClientError('OUTSIDE', 422);
    }

    const now = Date.now();
    const seq = this.nextSeq++;
    this.events.push({ seq, action: body.action, at: now, store: body.store });

    if (body.action === 'start') {
      this.activeStore = body.store;
      this.actualStartMs = now;
      this.currentState = 'working';
      this.allowedActions = ['pause', 'end'];
    } else if (body.action === 'pause') {
      this.breakStartMs = now;
      this.currentState = 'on_break';
      this.allowedActions = ['resume'];
    } else if (body.action === 'resume') {
      if (this.breakStartMs) {
        this.totalBreakMs += now - this.breakStartMs;
        this.breakStartMs = null;
      }
      this.currentState = 'working';
      this.allowedActions = ['pause', 'end'];
    } else if (body.action === 'end') {
      this.currentState = 'clocked_out';
      this.allowedActions = [];
    }

    const res: EventPostResponse = { seq, at: now };
    this.idempotencyMap.set(scopedKey, { path: '/events', body: serializedBody, response: res });
    return res;
  }

  public getCorrections(storeId?: string): CorrectionDto[] {
    const session = this.getSession();
    if (session.company !== 'cmp_dahab_demo') return [];
    if (session.role === 'employee') {
      return this.corrections.filter((c) => c.person === session.id);
    }
    if (session.role === 'manager') {
      const allowed = new Set(session.authorizedStores ?? []);
      return this.corrections.filter(
        (c) => (!storeId || c.storeId === storeId) && allowed.has(c.storeId ?? ''),
      );
    }
    return storeId ? this.corrections.filter((c) => c.storeId === storeId) : this.corrections;
  }

  public postCorrection(serializedBody: string, idempotencyKey: string): CorrectionPostResponse {
    const session = this.getSession();
    const scopedKey = `${session.company}:${session.id}:${idempotencyKey}`;
    const existing = this.idempotencyMap.get(scopedKey);
    if (existing) {
      if (existing.path !== '/corrections' || existing.body !== serializedBody) {
        throw new ApiClientError('KEY_REUSED', 409);
      }
      return existing.response as CorrectionPostResponse;
    }

    const body = JSON.parse(serializedBody) as CorrectionPostBody;
    if (!body.reason || body.reason.trim().length < 5) {
      throw new ApiClientError('INVALID_CORRECTION', 422);
    }

    const id = this.nextCorrectionId++;
    this.corrections.unshift({
      id,
      person: session.id,
      personName: session.name ?? session.id,
      storeId: session.authorizedStores?.[0] ?? 'DAH-MEC',
      type: 'forgotten_end',
      proposed: body.proposed,
      reason: body.reason,
      requested: Date.now(),
      approved_event: null,
      superseded: null,
    });

    const res: CorrectionPostResponse = { id };
    this.idempotencyMap.set(scopedKey, { path: '/corrections', body: serializedBody, response: res });
    return res;
  }

  public postApprove(serializedBody: string, idempotencyKey: string): ApprovePostResponse {
    const session = this.getSession();
    if (session.role === 'employee') throw new ApiClientError('FORBIDDEN', 403);
    const scopedKey = `${session.company}:${session.id}:${idempotencyKey}`;
    const existing = this.idempotencyMap.get(scopedKey);
    if (existing) {
      if (existing.path !== '/approve' || existing.body !== serializedBody) {
        throw new ApiClientError('KEY_REUSED', 409);
      }
      return existing.response as ApprovePostResponse;
    }

    const body = JSON.parse(serializedBody) as ApprovePostBody;
    if (this.periodLocked && !body.revision) {
      throw new ApiClientError('LOCKED', 409);
    }

    const item = this.corrections.find((c) => c.id === body.id);
    if (!item) throw new ApiClientError('STALE_REQUEST', 409);
    if (session.role === 'manager' && !(session.authorizedStores ?? []).includes(item.storeId ?? '')) {
      throw new ApiClientError('FORBIDDEN', 403);
    }

    const seq = this.nextSeq++;
    const now = Date.now();
    item.approved_event = seq;
    this.events.push({
      seq,
      action: 'end',
      at: item.proposed,
      store: item.storeId ?? 'DAH-MEC',
      revision: body.revision ? 2 : 1,
    });

    this.auditLogs.unshift({
      id: `aud_${now}`,
      company: session.company,
      actorName: session.name ?? session.id,
      actorRole: session.role === 'owner' ? 'İşletme Sahibi' : 'Mağaza Müdürü',
      action: body.revision ? 'Kilitli Dönem Revizyonu' : 'Düzeltme Onayı',
      target: `${item.personName ?? item.person} · #${item.id}`,
      beforeValue: 'Eksik çıkış kaydı',
      afterValue: `Onaylandı (seq #${seq})`,
      reason: item.reason,
      timestampMs: now,
    });

    const res: ApprovePostResponse = { seq, at: now };
    this.idempotencyMap.set(scopedKey, { path: '/approve', body: serializedBody, response: res });
    return res;
  }

  public getTimesheet(storeId: string, personId: string): TimesheetResponse {
    const session = this.getSession();
    if (session.company !== 'cmp_dahab_demo') {
      return { events: [], planned: [], work: {}, breaks: {}, incomplete: false, locked: false };
    }
    if (session.role === 'employee' && personId !== session.id) {
      throw new ApiClientError('FORBIDDEN', 403);
    }
    return {
      events: this.events.filter((e) => !storeId || e.store === storeId),
      planned: this.shifts,
      work: {
        '2026-12-28': 28800000,
        '2026-12-29': 27000000,
      },
      breaks: {
        '2026-12-28': 2700000,
        '2026-12-29': 2400000,
      },
      incomplete: this.corrections.some((c) => c.person === personId && c.approved_event === null),
      locked: this.periodLocked,
    };
  }

  // Extended Demo getters/mutations
  public getShifts(): ShiftItem[] {
    const session = this.getSession();
    if (session.company !== 'cmp_dahab_demo') return [];
    return this.shifts;
  }

  public addShift(shift: ShiftItem): ShiftItem {
    this.shifts.push(shift);
    return shift;
  }

  public getLeaves(): DemoLeaveRequest[] {
    const session = this.getSession();
    if (session.company !== 'cmp_dahab_demo') return [];
    if (session.role === 'employee') return this.leaves.filter((l) => l.personId === session.id);
    return this.leaves;
  }

  public addLeave(leave: DemoLeaveRequest): DemoLeaveRequest {
    this.leaves.unshift(leave);
    return leave;
  }

  public updateLeaveStatus(id: string, status: DemoLeaveRequest['status']): void {
    const item = this.leaves.find((l) => l.id === id);
    if (item) item.status = status;
  }

  public getPayroll(): DemoPayrollRecord[] {
    const session = this.getSession();
    if (!session.payroll) {
      throw new ApiClientError('FORBIDDEN', 403);
    }
    if (session.company !== 'cmp_dahab_demo') return [];
    if (session.role === 'employee') return this.payroll.filter((p) => p.personId === session.id);
    return this.payroll;
  }

  public getNotifications(): DemoNotification[] {
    const session = this.getSession();
    return this.notifications.filter(
      (n) =>
        n.company === session.company &&
        (n.targetRole === 'all' || n.targetRole === session.role || session.role === 'owner'),
    );
  }

  public markAllNotificationsRead(): void {
    const session = this.getSession();
    this.notifications.forEach((n) => {
      if (n.company === session.company) n.read = true;
    });
  }

  public getAuditLogs(): DemoAuditLog[] {
    const session = this.getSession();
    return this.auditLogs.filter((a) => a.company === session.company);
  }

  public getDocuments(): DemoDocumentItem[] {
    const session = this.getSession();
    if (session.company !== 'cmp_dahab_demo') return [];
    return session.role === 'employee'
      ? this.documents.filter((d) => d.personId === session.id)
      : this.documents;
  }

  public isPeriodLocked(): boolean {
    return this.periodLocked;
  }

  public togglePeriodLock(): boolean {
    const session = this.getSession();
    if (session.role !== 'owner') throw new ApiClientError('FORBIDDEN', 403);
    this.periodLocked = !this.periodLocked;
    this.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      company: session.company,
      actorName: session.name ?? session.id,
      actorRole: 'İşletme Sahibi',
      action: this.periodLocked ? 'Dönem Kilitlendi' : 'Dönem Kilidi Açıldı',
      target: '2026-12 Dönemi',
      beforeValue: this.periodLocked ? 'Açık' : 'Kilitli',
      afterValue: this.periodLocked ? 'Kilitli' : 'Açık',
      timestampMs: Date.now(),
    });
    return this.periodLocked;
  }

  // Admin methods (only for role === 'admin')
  public getCompanies(): DemoCompany[] {
    const session = this.getSession();
    if (session.role !== 'admin') throw new ApiClientError('FORBIDDEN', 403);
    return this.companies;
  }

  public addCompany(company: Omit<DemoCompany, 'storeCount' | 'userCount'>): DemoCompany {
    const session = this.getSession();
    if (session.role !== 'admin') throw new ApiClientError('FORBIDDEN', 403);
    const created: DemoCompany = { ...company, storeCount: 0, userCount: 0 };
    this.companies.push(created);
    this.storesByCompany[created.id] = [];
    this.peopleByCompany[created.id] = [];
    return created;
  }

  public toggleCompanyActive(companyId: string): void {
    const session = this.getSession();
    if (session.role !== 'admin') throw new ApiClientError('FORBIDDEN', 403);
    const c = this.companies.find((x) => x.id === companyId);
    if (c) c.active = !c.active;
  }

  public getAllUsersAdmin(): Array<PersonDto & { companyId: string; companyName: string }> {
    const session = this.getSession();
    if (session.role !== 'admin') throw new ApiClientError('FORBIDDEN', 403);
    const out: Array<PersonDto & { companyId: string; companyName: string }> = [];
    for (const c of this.companies) {
      for (const p of this.peopleByCompany[c.id] ?? []) {
        out.push({ ...p, companyId: c.id, companyName: c.name });
      }
    }
    return out;
  }

  public toggleUserActiveAdmin(companyId: string, personId: string): void {
    const session = this.getSession();
    if (session.role !== 'admin') throw new ApiClientError('FORBIDDEN', 403);
    const list = this.peopleByCompany[companyId] ?? [];
    const person = list.find((p) => p.id === personId);
    if (person) {
      person.active = person.active === false ? true : false;
    }
  }

  public importUsersAdmin(
    companyId: string,
    rows: Array<{ storeId: string; role: SessionResponse['role']; name: string }>,
  ): number {
    const session = this.getSession();
    if (session.role !== 'admin' && session.role !== 'owner') {
      throw new ApiClientError('FORBIDDEN', 403);
    }
    const list = this.peopleByCompany[companyId] ?? [];
    let added = 0;
    for (const r of rows) {
      const id = `${r.storeId.toLowerCase()}_${r.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now().toString().slice(-3)}`;
      list.push({
        id,
        name: r.name,
        role: r.role,
        storeId: r.storeId,
        active: true,
        liveStatus: 'expected',
      });
      added++;
    }
    this.peopleByCompany[companyId] = list;
    return added;
  }
}

export const demoStore = new DemoStore();
