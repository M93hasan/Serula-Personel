import type { UserRole } from '@/types/api';

export interface ImportedPersonRow {
  storeId: string;
  role: UserRole;
  name: string;
}

const STORE_NAME_MAP: Record<string, string> = {
  'dahab irbid': 'DAH-IRB',
  'dah-irb': 'DAH-IRB',
  'irbid': 'DAH-IRB',
  'dahab mecca mall': 'DAH-MEC',
  'dah-mec': 'DAH-MEC',
  'mecca mall': 'DAH-MEC',
  'dahab abdali mall': 'DAH-ABD',
  'dah-abd': 'DAH-ABD',
  'abdali mall': 'DAH-ABD',
};

function resolveStoreId(raw: string): string | null {
  const key = raw.trim().toLowerCase();
  return STORE_NAME_MAP[key] ?? null;
}

/**
 * Parses either:
 * 1) Store-grouped sheet format (like Google Sheets CSV export):
 *    "DAHAB Irbid,"
 *    "mudur ,saqer"
 *    "personal ,majid"
 *    ",muhammet"
 * 2) Standard 3-column CSV: "store,role,name"
 */
export function parsePersonnelCsv(csvText: string): ImportedPersonRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && l !== ',');

  const rows: ImportedPersonRow[] = [];
  let currentStore = 'DAH-MEC';
  let currentRole: UserRole = 'employee';

  for (const line of lines) {
    const cols = line.split(',').map((c) => c.trim());
    const col0 = (cols[0] ?? '').toLowerCase();
    const col1 = (cols[1] ?? '').trim();
    const col2 = (cols[2] ?? '').trim();

    // Check 3-column format: store,role,name
    const directStore = resolveStoreId(cols[0] ?? '');
    if (directStore && col2) {
      const r: UserRole =
        col1.toLowerCase().includes('owner') || col1.toLowerCase().includes('sahip')
          ? 'owner'
          : col1.toLowerCase().includes('mudur') || col1.toLowerCase().includes('manager')
            ? 'manager'
            : 'employee';
      rows.push({ storeId: directStore, role: r, name: col2 });
      continue;
    }

    // Store section header (e.g. "DAHAB Irbid,")
    if (directStore && !col1) {
      currentStore = directStore;
      continue;
    }

    if (col0.includes('firma sah') || col0.includes('owner') || col0.includes('admin')) {
      currentRole = 'owner';
      if (col1) rows.push({ storeId: currentStore, role: 'owner', name: col1 });
      continue;
    }

    if (col0.includes('mudur') || col0.includes('müdür') || col0.includes('manager')) {
      currentRole = 'manager';
      if (col1) rows.push({ storeId: currentStore, role: 'manager', name: col1 });
      continue;
    }

    if (col0.includes('personal') || col0.includes('personel') || col0.includes('employee')) {
      currentRole = 'employee';
      if (col1) rows.push({ storeId: currentStore, role: 'employee', name: col1 });
      continue;
    }

    // Continuation row: ",muhammet"
    if (!col0 && col1) {
      rows.push({ storeId: currentStore, role: currentRole, name: col1 });
    }
  }

  return rows;
}
