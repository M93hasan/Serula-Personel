# API İhtiyaçları ve Sözleşme Eksikleri (`web/docs/API_REQUIREMENTS.md`)

Ajan 1'in `agent/personnel-api:api/README.md` sözleşmesindeki mevcut uç noktalar (`GET /session`, `GET /stores`, `GET /people`, `GET /today`, `GET /corrections`, `GET /timesheet`, `POST /events`, `POST /corrections`, `POST /approve`) `web/src/services/apiClient.ts` içine bağlanmıştır.

Aşağıdaki ekranlar ve özellikler için ek backend uç noktaları/alanları gerekmektedir:

| # | Endpoint | HTTP | İstek / Parametre | Beklenen Yanıt | Kullanıldığı Ekran |
|---|---|---|---|---|---|
| 1 | `/auth/login` & `/auth/logout` | `POST` | `{ username, password }` | `{ ok: true }` (HttpOnly session cookie) | `LoginPage`, `ProfilePage` |
| 2 | `/today` (genişletme) | `GET` | — | `serverTimeMs`, `actualStartMs`, `totalBreakMs`, `currentState` | `EmployeeHomePage` |
| 3 | `/events` hata detayı | `POST` | `{ store, action, fix }` | `422` hatasında `{ error: "OUTSIDE", details: { distanceMeters, allowedRadiusMeters } }` | `EmployeeHomePage` (GPS Sheet) |
| 4 | `/shifts` | `GET / POST` | `?store=&week=` / `{ store, person, starts, ends, breakMinutes }` | `ShiftItem[]` (`status: draft \| published`, `holidayName`, `isHalfDay`) | `EmployeeShiftsPage`, `ManagerShiftsPage` |
| 5 | `/shifts/auto-suggest` | `POST` | `{ store, weekStart, minStaff }` | Önerilen taslak vardiyalar (yalnız sunucuda hesaplanır) | `ManagerShiftsPage` |
| 6 | `/leaves` | `GET / POST / PATCH` | `{ type, startDate, endDate, halfDay, reason }` | `LeaveRequest[]` + yıllık izin bakiyesi | `EmployeeActionsPage`, `ManagerApprovalsPage` |
| 7 | `/payroll` & `/periods/:id/lock` | `GET / POST` | `?period=2026-12` / `{ locked: true }` | Yalnız onaylı maaş kalemleri, avanslar, ödemeler, `currency`, `locked` | `EmployeeActionsPage`, `OwnerMorePage` |
| 8 | `/stores` (yazma) | `POST / PATCH` | `{ name, address, normalHours, fridayHours, radiusMeters, minStaff }` | `StoreDto` | `OwnerStoresPage` |
| 9 | `/notifications` | `GET / POST` | `/notifications/read-all` | `NotificationItem[]` | `NotificationsPage` |
| 10 | `/audit-logs` | `GET` | `?store=&from=&to=` | `AuditLogItem[]` | `OwnerMorePage`, `OwnerStaffPage` |
| 11 | `/reports/export` | `GET` | `?type=&from=&to=&format=csv\|pdf` | Dosya akışı (`text/csv` veya `application/pdf`) | `OwnerReportsPage` |
