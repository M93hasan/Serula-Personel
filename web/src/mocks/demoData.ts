import type {
  AttendanceEventDto,
  CorrectionDto,
  PersonDto,
  SessionResponse,
  ShiftItem,
  StoreDto,
} from '@/types/api';

// NOT: Bu dosyadaki tüm isim, koordinat, telefon ve ücret bilgileri YALNIZCA DEMO/TEST amaçlıdır.
// Gerçek çalışan veya konum verisi içermez (README § 12 & § 22.3).

export interface DemoUserAccount {
  username: string;
  password: string;
  session: SessionResponse;
  storeId: string;
}

export interface DemoLeaveRequest {
  id: string;
  personId: string;
  personName: string;
  storeId: string;
  type: 'annual' | 'sick' | 'unpaid' | 'half_day';
  typeLabel: string;
  startDate: string;
  endDate: string;
  halfDay: boolean;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  attachmentName?: string;
}

export interface DemoNotification {
  id: string;
  company: string;
  targetRole: 'all' | 'employee' | 'manager' | 'owner';
  storeId?: string;
  title: string;
  body: string;
  category: 'shift' | 'attendance' | 'approval' | 'payroll' | 'announcement';
  createdAtMs: number;
  read: boolean;
}

export interface DemoPayrollRecord {
  personId: string;
  personName: string;
  storeId: string;
  period: string;
  currency: string;
  approvedNet: number;
  overtimeAmount: number;
  allowances: number;
  advances: number;
  deductions: number;
  paidAmount: number;
  remainingBalance: number;
  status: 'draft' | 'approved' | 'paid';
  locked: boolean;
  payments: Array<{
    id: string;
    date: string;
    amount: number;
    method: string;
    note: string;
  }>;
}

export interface DemoAuditLog {
  id: string;
  company: string;
  actorName: string;
  actorRole: string;
  action: string;
  target: string;
  beforeValue: string;
  afterValue: string;
  reason?: string;
  timestampMs: number;
}

export interface DemoDocumentItem {
  id: string;
  personId: string;
  title: string;
  category: string;
  uploadedAt: string;
  sizeLabel: string;
}

export interface DemoCompany {
  id: string;
  name: string;
  country: string;
  timezone: string;
  currency: string;
  active: boolean;
  storeCount: number;
  userCount: number;
}

export const DEMO_COMPANIES: DemoCompany[] = [
  {
    id: 'cmp_dahab_demo',
    name: 'DAHAB GROUP (Demo)',
    country: 'JO',
    timezone: 'Asia/Amman',
    currency: 'JOD',
    active: true,
    storeCount: 3,
    userCount: 16,
  },
  {
    id: 'cmp_other_demo',
    name: 'Kuzey Test Mağazacılık (Demo)',
    country: 'JO',
    timezone: 'Asia/Amman',
    currency: 'JOD',
    active: true,
    storeCount: 1,
    userCount: 1,
  },
];

export const DEMO_ACCOUNTS: DemoUserAccount[] = [
  {
    username: 'personel@dahab-demo.test',
    password: 'demo-user-1',
    storeId: 'DAH-MEC',
    session: {
      company: 'cmp_dahab_demo',
      companyName: 'DAHAB GROUP (Demo)',
      id: 'emp_mec_1',
      name: 'Tariq Al-Mansoor (Demo)',
      role: 'employee',
      zone: 'Asia/Amman',
      payroll: true,
      currency: 'JOD',
      authorizedStores: ['DAH-MEC'],
    },
  },
  {
    username: 'mudur@dahab-demo.test',
    password: 'demo-user-2',
    storeId: 'DAH-MEC',
    session: {
      company: 'cmp_dahab_demo',
      companyName: 'DAHAB GROUP (Demo)',
      id: 'mgr_mec_1',
      name: 'Layla Haddad (Demo)',
      role: 'manager',
      zone: 'Asia/Amman',
      payroll: false,
      currency: 'JOD',
      authorizedStores: ['DAH-MEC'],
    },
  },
  {
    username: 'sahip@dahab-demo.test',
    password: 'demo-user-3',
    storeId: 'DAH-MEC',
    session: {
      company: 'cmp_dahab_demo',
      companyName: 'DAHAB GROUP (Demo)',
      id: 'own_dahab_1',
      name: 'Karim Al-Zoubi (Demo)',
      role: 'owner',
      zone: 'Asia/Amman',
      payroll: true,
      currency: 'JOD',
      authorizedStores: ['DAH-IRB', 'DAH-MEC', 'DAH-ABD'],
    },
  },
  {
    username: 'admin@serula-demo.test',
    password: 'demo-admin-1',
    storeId: 'DAH-MEC',
    session: {
      company: 'cmp_dahab_demo',
      companyName: 'Serula Platform Admin',
      id: 'adm_serula_1',
      name: 'Sistem Yöneticisi (Admin)',
      role: 'admin',
      zone: 'Asia/Amman',
      payroll: true,
      currency: 'JOD',
      authorizedStores: ['DAH-IRB', 'DAH-MEC', 'DAH-ABD'],
    },
  },
  {
    username: 'izole@kuzey-demo.test',
    password: 'demo-user-4',
    storeId: 'OTH-01',
    session: {
      company: 'cmp_other_demo',
      companyName: 'Kuzey Test Mağazacılık (Demo)',
      id: 'emp_other_1',
      name: 'Zeyd Test (Şirket B)',
      role: 'owner',
      zone: 'Asia/Amman',
      payroll: true,
      currency: 'JOD',
      authorizedStores: ['OTH-01'],
    },
  },
];

export const DEMO_STORES: Record<string, StoreDto[]> = {
  cmp_dahab_demo: [
    {
      id: 'DAH-IRB',
      code: 'DAH-IRB',
      name: 'DAHAB Irbid',
      verified: 0,
      address: 'Pr. Hasan St., Irbid, Jordan (Demo)',
      normalHours: '09:30–00:00',
      fridayHours: '13:00–00:00',
      ramadanHours: '10:30–01:00',
      specialHours: 'Bayram 1. gün kapalı',
      radiusMeters: 50,
      minStaff: 3,
      managerId: 'mgr_irb_1',
      managerName: 'Omar Khalil (Demo)',
      active: true,
      lat: null,
      lon: null,
      mapUrl: 'https://maps.app.goo.gl/CY5DS2AuoFrRSTZs6',
    },
    {
      id: 'DAH-MEC',
      code: 'DAH-MEC',
      name: 'DAHAB Mecca Mall',
      verified: 1,
      address: 'Mecca St., Mecca Mall 1. Kat F1-55, Amman',
      normalHours: '10:00–22:00',
      fridayHours: '12:00–22:00',
      ramadanHours: '11:00–23:30',
      specialHours: 'Yarım gün tatillerde 12:00–22:00',
      radiusMeters: 50,
      minStaff: 4,
      managerId: 'mgr_mec_1',
      managerName: 'Layla Haddad (Demo)',
      active: true,
      // Demo test koordinatı (gerçek mağaza koordinatı saha doğrulaması sonrası girilir)
      lat: 31.9765,
      lon: 35.8432,
      mapUrl: 'https://maps.app.goo.gl/7xrzAVdWrjJPmJP57',
    },
    {
      id: 'DAH-ABD',
      code: 'DAH-ABD',
      name: 'DAHAB Abdali Mall',
      verified: 0,
      address: 'Boulevard Al Abdali, Abdali Mall 2. Kat, Amman',
      normalHours: '10:00–22:00',
      fridayHours: '13:00–22:30',
      ramadanHours: '11:00–23:30',
      specialHours: 'Standart AVM takvimi',
      radiusMeters: 50,
      minStaff: 3,
      managerId: 'mgr_abd_1',
      managerName: 'Rana Nasser (Demo)',
      active: true,
      lat: null,
      lon: null,
      mapUrl: 'https://maps.app.goo.gl/d32q3ELWU6wJYCmU8',
    },
  ],
  cmp_other_demo: [
    {
      id: 'OTH-01',
      code: 'OTH-01',
      name: 'Kuzey Test Merkez',
      verified: 1,
      address: 'Test Cad. No: 1, Amman',
      normalHours: '09:00–21:00',
      fridayHours: '13:00–21:00',
      radiusMeters: 50,
      minStaff: 2,
      managerName: 'Zeyd Test',
      active: true,
      lat: 31.95,
      lon: 35.91,
    },
  ],
};

const BASE_DAY = Date.UTC(2026, 11, 30, 7, 0, 0); // 10:00 Asia/Amman

export const DEMO_PEOPLE: Record<string, PersonDto[]> = {
  cmp_dahab_demo: [
    // DAH-MEC (6 kişi)
    { id: 'emp_mec_1', name: 'Tariq Al-Mansoor (Demo)', role: 'employee', title: 'Kıdemli Satış Danışmanı', storeId: 'DAH-MEC', phone: '+962 79 000 0101', email: 'tariq.demo@example.test', hireDate: '15/03/2024', weeklyHours: 48, active: true, liveStatus: 'expected', shiftLabel: '10:00–18:00' },
    { id: 'emp_mec_2', name: 'Nour Al-Din (Demo)', role: 'employee', title: 'Satış Danışmanı', storeId: 'DAH-MEC', phone: '+962 79 000 0102', email: 'nour.demo@example.test', hireDate: '01/06/2024', weeklyHours: 48, active: true, liveStatus: 'working', actualStartMs: BASE_DAY - 120000, workedMs: 11700000, breakMs: 900000, shiftLabel: '10:00–18:00' },
    { id: 'emp_mec_3', name: 'Huda Salem (Demo)', role: 'employee', title: 'Kasiyer', storeId: 'DAH-MEC', phone: '+962 79 000 0103', email: 'huda.demo@example.test', hireDate: '10/09/2024', weeklyHours: 48, active: true, liveStatus: 'on_break', actualStartMs: BASE_DAY, workedMs: 10800000, breakMs: 600000, shiftLabel: '10:00–18:00' },
    { id: 'emp_mec_4', name: 'Yusuf Darwish (Demo)', role: 'employee', title: 'Depo & Stok', storeId: 'DAH-MEC', phone: '+962 79 000 0104', email: 'yusuf.demo@example.test', hireDate: '20/01/2025', weeklyHours: 48, active: true, liveStatus: 'late', shiftLabel: '10:00–18:00' },
    { id: 'emp_mec_5', name: 'Salma Faris (Demo)', role: 'employee', title: 'Satış Danışmanı', storeId: 'DAH-MEC', tempStoreId: 'DAH-ABD', tempAssignmentRange: '01/01–07/01', phone: '+962 79 000 0105', email: 'salma.demo@example.test', hireDate: '05/04/2025', weeklyHours: 40, active: true, liveStatus: 'on_leave', shiftLabel: 'İzinli' },
    { id: 'mgr_mec_1', name: 'Layla Haddad (Demo)', role: 'manager', title: 'Mağaza Müdürü', storeId: 'DAH-MEC', phone: '+962 79 000 0100', email: 'layla.demo@example.test', hireDate: '01/01/2023', weeklyHours: 48, active: true, liveStatus: 'working', actualStartMs: BASE_DAY - 600000, workedMs: 12300000, breakMs: 0, shiftLabel: '09:30–18:30' },
    // DAH-IRB (5 kişi)
    { id: 'mgr_irb_1', name: 'Omar Khalil (Demo)', role: 'manager', title: 'Mağaza Müdürü', storeId: 'DAH-IRB', phone: '+962 79 000 0200', email: 'omar.demo@example.test', hireDate: '12/02/2023', weeklyHours: 48, active: true, liveStatus: 'working', actualStartMs: BASE_DAY - 1800000, workedMs: 13500000, breakMs: 0, shiftLabel: '09:30–18:30' },
    { id: 'emp_irb_1', name: 'Zaid Al-Harbi (Demo)', role: 'employee', title: 'Satış Danışmanı', storeId: 'DAH-IRB', phone: '+962 79 000 0201', email: 'zaid.demo@example.test', hireDate: '01/08/2024', weeklyHours: 48, active: true, liveStatus: 'working', actualStartMs: BASE_DAY - 1500000, workedMs: 12900000, breakMs: 900000, shiftLabel: '09:30–17:30' },
    { id: 'emp_irb_2', name: 'Maha Odeh (Demo)', role: 'employee', title: 'Kasiyer', storeId: 'DAH-IRB', phone: '+962 79 000 0202', email: 'maha.demo@example.test', hireDate: '14/11/2024', weeklyHours: 48, active: true, liveStatus: 'expected', shiftLabel: '16:00–00:00' },
    { id: 'emp_irb_3', name: 'Fadi Qasem (Demo)', role: 'employee', title: 'Satış Danışmanı', storeId: 'DAH-IRB', phone: '+962 79 000 0203', email: 'fadi.demo@example.test', hireDate: '03/03/2025', weeklyHours: 48, active: true, liveStatus: 'working', actualStartMs: BASE_DAY, workedMs: 11700000, breakMs: 0, shiftLabel: '09:30–17:30' },
    { id: 'emp_irb_4', name: 'Lina Barakat (Demo)', role: 'employee', title: 'Satış Danışmanı', storeId: 'DAH-IRB', phone: '+962 79 000 0204', email: 'lina.demo@example.test', hireDate: '01/09/2023', weeklyHours: 40, active: false, liveStatus: 'clocked_out', shiftLabel: 'Pasif (Arşiv)' },
    // DAH-ABD (5 kişi)
    { id: 'mgr_abd_1', name: 'Rana Nasser (Demo)', role: 'manager', title: 'Mağaza Müdürü', storeId: 'DAH-ABD', phone: '+962 79 000 0300', email: 'rana.demo@example.test', hireDate: '01/05/2023', weeklyHours: 48, active: true, liveStatus: 'working', actualStartMs: BASE_DAY, workedMs: 11700000, breakMs: 0, shiftLabel: '10:00–19:00' },
    { id: 'emp_abd_1', name: 'Sami Khoury (Demo)', role: 'employee', title: 'Satış Danışmanı', storeId: 'DAH-ABD', phone: '+962 79 000 0301', email: 'sami.demo@example.test', hireDate: '19/07/2024', weeklyHours: 48, active: true, liveStatus: 'working', actualStartMs: BASE_DAY + 300000, workedMs: 11400000, breakMs: 0, shiftLabel: '10:00–18:00' },
    { id: 'emp_abd_2', name: 'Dina Tawfiq (Demo)', role: 'employee', title: 'Kasiyer', storeId: 'DAH-ABD', phone: '+962 79 000 0302', email: 'dina.demo@example.test', hireDate: '22/10/2024', weeklyHours: 48, active: true, liveStatus: 'on_break', actualStartMs: BASE_DAY, workedMs: 10500000, breakMs: 1200000, shiftLabel: '10:00–18:00' },
    { id: 'emp_abd_3', name: 'Kareem Jaber (Demo)', role: 'employee', title: 'Satış Danışmanı', storeId: 'DAH-ABD', phone: '+962 79 000 0303', email: 'kareem.demo@example.test', hireDate: '11/02/2025', weeklyHours: 48, active: true, liveStatus: 'late', shiftLabel: '10:00–18:00' },
    { id: 'emp_abd_4', name: 'Aya Sabri (Demo)', role: 'employee', title: 'Satış Danışmanı', storeId: 'DAH-ABD', phone: '+962 79 000 0304', email: 'aya.demo@example.test', hireDate: '01/07/2025', weeklyHours: 40, active: true, liveStatus: 'expected', shiftLabel: '14:00–22:00' },
  ],
  cmp_other_demo: [
    { id: 'emp_other_1', name: 'Zeyd Test (Şirket B)', role: 'owner', title: 'Şirket B Yöneticisi', storeId: 'OTH-01', active: true, liveStatus: 'working', shiftLabel: '09:00–18:00' },
  ],
};

export const DEMO_INITIAL_CORRECTIONS: CorrectionDto[] = [
  {
    id: 101,
    person: 'emp_mec_1',
    personName: 'Tariq Al-Mansoor (Demo)',
    storeId: 'DAH-MEC',
    type: 'forgotten_end',
    proposed: Date.UTC(2026, 11, 29, 15, 5, 0), // 18:05 Amman
    reason: 'Mağaza kapanışında kasa teslimi sırasında çıkış yapmayı unuttum.',
    requested: Date.UTC(2026, 11, 30, 6, 30, 0),
    approved_event: null,
    superseded: null,
  },
  {
    id: 102,
    person: 'emp_mec_4',
    personName: 'Yusuf Darwish (Demo)',
    storeId: 'DAH-MEC',
    type: 'break_fix',
    proposed: Date.UTC(2026, 11, 29, 11, 30, 0),
    reason: 'Mola bitişinde internet kesintisi nedeniyle kayıt geç düştü.',
    requested: Date.UTC(2026, 11, 29, 12, 0, 0),
    approved_event: 45,
    superseded: null,
  },
];

export const DEMO_SHIFTS: ShiftItem[] = [
  { id: 'shf_sun', store: 'DAH-MEC', storeName: 'DAHAB Mecca Mall', starts: Date.UTC(2026, 11, 27, 7, 0), ends: Date.UTC(2026, 11, 27, 15, 0), breakMinutes: 45, status: 'published' },
  { id: 'shf_mon', store: 'DAH-MEC', storeName: 'DAHAB Mecca Mall', starts: Date.UTC(2026, 11, 28, 7, 0), ends: Date.UTC(2026, 11, 28, 15, 0), breakMinutes: 45, status: 'published' },
  { id: 'shf_tue', store: 'DAH-MEC', storeName: 'DAHAB Mecca Mall', starts: Date.UTC(2026, 11, 29, 7, 0), ends: Date.UTC(2026, 11, 29, 15, 0), breakMinutes: 45, status: 'published' },
  { id: 'shf_wed', store: 'DAH-MEC', storeName: 'DAHAB Mecca Mall', starts: Date.UTC(2026, 11, 30, 7, 0), ends: Date.UTC(2026, 11, 30, 15, 0), breakMinutes: 45, status: 'published' },
  { id: 'shf_thu', store: 'DAH-IRB', storeName: 'DAHAB Irbid (Geçici)', starts: Date.UTC(2026, 11, 31, 13, 0), ends: Date.UTC(2026, 11, 31, 21, 0), breakMinutes: 45, status: 'published', isCrossMidnight: true, isHalfDay: true, holidayName: 'Yılbaşı Arifesi (Yarım Gün)' },
  { id: 'shf_fri', store: 'DAH-MEC', storeName: 'DAHAB Mecca Mall', starts: Date.UTC(2027, 0, 1, 9, 0), ends: Date.UTC(2027, 0, 1, 17, 0), breakMinutes: 45, status: 'published', holidayName: 'Yılbaşı (Ürdün Resmî Tatil)' },
];

export const DEMO_EVENTS_HISTORY: AttendanceEventDto[] = [
  { seq: 1, action: 'start', at: Date.UTC(2026, 11, 28, 7, 1), store: 'DAH-MEC' },
  { seq: 2, action: 'pause', at: Date.UTC(2026, 11, 28, 10, 30), store: 'DAH-MEC' },
  { seq: 3, action: 'resume', at: Date.UTC(2026, 11, 28, 11, 15), store: 'DAH-MEC' },
  { seq: 4, action: 'end', at: Date.UTC(2026, 11, 28, 15, 5), store: 'DAH-MEC' },
  { seq: 5, action: 'start', at: Date.UTC(2026, 11, 29, 7, 2), store: 'DAH-MEC' },
  { seq: 6, action: 'pause', at: Date.UTC(2026, 11, 29, 10, 45), store: 'DAH-MEC' },
  { seq: 7, action: 'resume', at: Date.UTC(2026, 11, 29, 11, 25), store: 'DAH-MEC' },
];

export const DEMO_LEAVES: DemoLeaveRequest[] = [
  {
    id: 'lv_1',
    personId: 'emp_mec_1',
    personName: 'Tariq Al-Mansoor (Demo)',
    storeId: 'DAH-MEC',
    type: 'annual',
    typeLabel: 'Yıllık İzin',
    startDate: '12/01/2027',
    endDate: '13/01/2027',
    halfDay: false,
    reason: 'Aile ziyareti',
    status: 'pending',
  },
  {
    id: 'lv_2',
    personId: 'emp_mec_5',
    personName: 'Salma Faris (Demo)',
    storeId: 'DAH-MEC',
    type: 'half_day',
    typeLabel: 'Yarım Gün İzin',
    startDate: '30/12/2026',
    endDate: '30/12/2026',
    halfDay: true,
    reason: 'Resmî evrak işlemi',
    status: 'approved',
  },
];

export const DEMO_PAYROLL: DemoPayrollRecord[] = [
  {
    personId: 'emp_mec_1',
    personName: 'Tariq Al-Mansoor (Demo)',
    storeId: 'DAH-MEC',
    period: '2026-12',
    currency: 'JOD',
    approvedNet: 480.0,
    overtimeAmount: 35.5,
    allowances: 40.0,
    advances: 100.0,
    deductions: 15.0,
    paidAmount: 200.0,
    remainingBalance: 240.5,
    status: 'approved',
    locked: false,
    payments: [
      { id: 'pay_1', date: '15/12/2026', amount: 100.0, method: 'Nakit Avans', note: 'Ay ortası avans' },
      { id: 'pay_2', date: '25/12/2026', amount: 100.0, method: 'Banka Havalesi', note: 'Kısmi ödeme' },
    ],
  },
  {
    personId: 'emp_mec_2',
    personName: 'Nour Al-Din (Demo)',
    storeId: 'DAH-MEC',
    period: '2026-12',
    currency: 'JOD',
    approvedNet: 420.0,
    overtimeAmount: 18.0,
    allowances: 30.0,
    advances: 0,
    deductions: 0,
    paidAmount: 468.0,
    remainingBalance: 0,
    status: 'paid',
    locked: true,
    payments: [
      { id: 'pay_3', date: '28/12/2026', amount: 468.0, method: 'Banka Havalesi', note: 'Tam ödeme' },
    ],
  },
];

export const DEMO_NOTIFICATIONS: DemoNotification[] = [
  {
    id: 'ntf_1',
    company: 'cmp_dahab_demo',
    targetRole: 'employee',
    storeId: 'DAH-MEC',
    title: 'Eksik Çıkış Kaydı',
    body: '29/12/2026 tarihli vardiyanızda çıkış kaydı bulunamadı. Gerekçeli düzeltme talebi gönderebilirsiniz.',
    category: 'attendance',
    createdAtMs: Date.UTC(2026, 11, 30, 6, 0),
    read: false,
  },
  {
    id: 'ntf_2',
    company: 'cmp_dahab_demo',
    targetRole: 'all',
    storeId: 'DAH-MEC',
    title: 'Yeni Vardiya Yayınlandı',
    body: '27/12/2026 – 02/01/2027 haftalık vardiya planı yayınlandı.',
    category: 'shift',
    createdAtMs: Date.UTC(2026, 11, 26, 14, 0),
    read: true,
  },
  {
    id: 'ntf_3',
    company: 'cmp_dahab_demo',
    targetRole: 'manager',
    storeId: 'DAH-MEC',
    title: 'Bekleyen Düzeltme Talebi',
    body: 'Tariq Al-Mansoor (Demo) 29/12 çıkış saati için düzeltme talebi gönderdi.',
    category: 'approval',
    createdAtMs: Date.UTC(2026, 11, 30, 6, 30),
    read: false,
  },
  {
    id: 'ntf_4',
    company: 'cmp_dahab_demo',
    targetRole: 'all',
    title: 'Yılbaşı Çalışma Saatleri Duyurusu',
    body: '31/12/2026 yarım gün ve 01/01/2027 Ürdün resmî tatil vardiya düzenlemeleri takvime işlenmiştir.',
    category: 'announcement',
    createdAtMs: Date.UTC(2026, 11, 29, 9, 0),
    read: false,
  },
];

export const DEMO_AUDIT_LOGS: DemoAuditLog[] = [
  {
    id: 'aud_1',
    company: 'cmp_dahab_demo',
    actorName: 'Layla Haddad (Demo)',
    actorRole: 'Mağaza Müdürü',
    action: 'Düzeltme Onayı',
    target: 'Yusuf Darwish · 29/12 Mola',
    beforeValue: 'Eksik mola bitişi',
    afterValue: '14:30 (Onaylandı)',
    reason: 'İnternet kesintisi gerekçesi uygun bulundu',
    timestampMs: Date.UTC(2026, 11, 29, 12, 15),
  },
  {
    id: 'aud_2',
    company: 'cmp_dahab_demo',
    actorName: 'Karim Al-Zoubi (Demo)',
    actorRole: 'İşletme Sahibi',
    action: 'Mağaza Ayarı Güncelleme',
    target: 'DAH-MEC · Yarıçap',
    beforeValue: '40 m',
    afterValue: '50 m',
    reason: 'Giriş kapısı ölçümü sonrası güncelleme',
    timestampMs: Date.UTC(2026, 11, 28, 10, 0),
  },
];

export const DEMO_DOCUMENTS: DemoDocumentItem[] = [
  { id: 'doc_1', personId: 'emp_mec_1', title: 'İş Sözleşmesi (Demo)', category: 'Sözleşme', uploadedAt: '15/03/2024', sizeLabel: '420 KB · PDF' },
  { id: 'doc_2', personId: 'emp_mec_1', title: 'KVKK Aydınlatma Metni (Demo)', category: 'Uyum', uploadedAt: '15/03/2024', sizeLabel: '185 KB · PDF' },
];
