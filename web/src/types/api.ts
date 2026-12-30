export type UserRole = 'employee' | 'manager' | 'owner' | 'admin';

export type PunchAction = 'start' | 'pause' | 'resume' | 'end';

export type ApiErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'PIN_REQUIRED'
  | 'INVALID_FIX'
  | 'STALE_FIX'
  | 'LOW_ACCURACY'
  | 'OUTSIDE'
  | 'BAD_SEQUENCE'
  | 'KEY_REUSED'
  | 'LOCKED'
  | 'STALE_REQUEST'
  | 'PENDING'
  | 'INVALID_CORRECTION'
  | 'INVALID_KEY'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export interface SessionResponse {
  company: string;
  id: string;
  role: UserRole;
  zone: string;
  payroll: boolean;
  name?: string;
  companyName?: string;
  currency?: string;
  authorizedStores?: string[];
}

export interface StoreDto {
  id: string;
  name: string;
  verified: 0 | 1;
  // Extended fields for UI & Demo (when backend provides or in demo mode)
  code?: string;
  address?: string;
  normalHours?: string;
  fridayHours?: string;
  ramadanHours?: string;
  specialHours?: string;
  radiusMeters?: number;
  minStaff?: number;
  managerId?: string;
  managerName?: string;
  active?: boolean;
  lat?: number | null;
  lon?: number | null;
  mapUrl?: string;
}

export interface PersonDto {
  id: string;
  name: string;
  role?: UserRole;
  title?: string;
  storeId?: string;
  tempStoreId?: string;
  tempAssignmentRange?: string;
  phone?: string;
  email?: string;
  hireDate?: string;
  weeklyHours?: number;
  active?: boolean;
  liveStatus?: 'working' | 'on_break' | 'late' | 'on_leave' | 'expected' | 'clocked_out';
  actualStartMs?: number | null;
  workedMs?: number;
  breakMs?: number;
  shiftLabel?: string;
}

export interface ShiftItem {
  id?: string;
  store: string;
  storeName?: string;
  starts: number;
  ends: number;
  breakMinutes?: number;
  status?: 'draft' | 'published';
  isCrossMidnight?: boolean;
  holidayName?: string;
  isHalfDay?: boolean;
}

export interface TodayResponse {
  date: string;
  week: string;
  shifts: ShiftItem[];
  allowed: PunchAction[];
  activeStore: string | null;
  serverTimeMs?: number;
  actualStartMs?: number | null;
  totalBreakMs?: number;
  currentState?: 'not_started' | 'working' | 'on_break' | 'clocked_out';
}

export interface CorrectionDto {
  id: number;
  person: string;
  personName?: string;
  storeId?: string;
  type?: 'forgotten_end' | 'forgotten_start' | 'break_fix' | 'timesheet_fix';
  proposed: number;
  reason: string;
  requested: number;
  approved_event: number | null;
  superseded: number | null;
  rejected?: boolean;
  reviewNote?: string;
}

export interface AttendanceEventDto {
  seq: number;
  action: PunchAction;
  at: number;
  store: string;
  revision?: number;
}

export interface TimesheetResponse {
  events: AttendanceEventDto[];
  planned: ShiftItem[];
  work: Record<string, number>;
  breaks: Record<string, number>;
  incomplete: boolean;
  locked?: boolean;
}

export interface GpsFix {
  lat: number;
  lon: number;
  accuracy: number;
  sampled: number;
}

export interface EventPostBody {
  store: string;
  action: PunchAction;
  fix?: GpsFix;
}

export interface EventPostResponse {
  seq: number;
  at: number;
}

export interface CorrectionPostBody {
  proposed: number;
  reason: string;
}

export interface CorrectionPostResponse {
  id: number;
}

export interface ApprovePostBody {
  id: number;
  revision?: boolean;
}

export interface ApprovePostResponse {
  seq: number;
  at: number;
}
