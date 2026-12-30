import { test, expect } from '@playwright/test';

const SCREENSHOT_DIR = 'docs/screenshots';

test.describe('Serula Personel Mobil Web E2E & Görsel Doğrulama', () => {
  test('1. Giriş, Personel akışı, GPS simülasyonu, düzeltme ve ekran görüntüleri', async ({ page, context }, testInfo) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 31.9765, longitude: 35.8432 });

    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Serula Personel' })).toBeVisible();

    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/01-login.png`, fullPage: false });
    }

    // Personel hızlı giriş
    await page.getByRole('button', { name: /Tariq Al-Mansoor/i }).click();
    await expect(page).toHaveURL(/\/employee$/);
    await expect(page.getByRole('heading', { name: 'Ana Sayfa' })).toBeVisible();

    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/02-employee-home.png`, fullPage: false });
    }

    // Yetkisiz sayfa erişimi (/owner -> /unauthorized)
    await page.goto('/owner');
    await expect(page).toHaveURL(/\/unauthorized/);
    await expect(page.getByRole('heading', { name: 'Yetkisiz Erişim' })).toBeVisible();
    await page.getByRole('button', { name: 'Ana Sayfama Dön' }).click();
    await expect(page).toHaveURL(/\/employee$/);

    // GPS doğrulama ekranını aç, OUTSIDE hatasını simüle et ve ekran görüntüsü al
    await page.getByRole('button', { name: 'GPS Doğrulama Ekranını Aç' }).click();
    await expect(page.getByRole('heading', { name: 'GPS Konum Doğrulama' })).toBeVisible();
    await page.locator('#gps-sim-select').selectOption('outside');
    await page.getByRole('button', { name: 'Kapat' }).click();
    await page.getByRole('button', { name: 'İşe Başla' }).click();
    await expect(page.getByText('Mağaza sınırları dışındasınız.')).toBeVisible();

    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/03-gps-verification.png`, fullPage: false });
    }

    // Geçerli konuma dönüp işe başla
    await page.locator('#gps-sim-select').selectOption('valid');
    await page.getByRole('button', { name: 'Tekrar Dene' }).click();
    await expect(page.getByRole('button', { name: 'Mola Başlat' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'İşi Bitir' })).toBeVisible();

    await page.getByRole('tab', { name: 'Vardiyalarım' }).click();
    await expect(page).toHaveURL(/\/employee\/shifts/);
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/08-shifts-calendar.png`, fullPage: false });
    }

    await page.getByRole('tab', { name: 'İşlemler' }).click();
    await expect(page).toHaveURL(/\/employee\/actions/);
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/09-timesheet.png`, fullPage: false });
    }

    await page.getByRole('button', { name: 'İzinlerim' }).click();
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/11-leave-management.png`, fullPage: false });
    }

    await page.getByRole('button', { name: 'Maaşım' }).click();
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/10-payroll.png`, fullPage: false });
    }

    // Koyu tema görünümü
    await page.getByRole('button', { name: /Tema değiştir/i }).click();
    await page.getByRole('button', { name: /Tema değiştir/i }).click();
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/15-dark-theme.png`, fullPage: false });
    }

    // Çıkış
    await page.getByRole('tab', { name: 'Profilim' }).click();
    await page.getByRole('button', { name: 'Güvenli Çıkış' }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test('2. Mağaza Müdürü ve İşletme Sahibi ekranları + ekran görüntüleri', async ({ page }, testInfo) => {
    await page.goto('/login');

    // Müdür girişi
    await page.getByRole('button', { name: /Layla Haddad/i }).click();
    await expect(page).toHaveURL(/\/manager$/);
    await expect(page.getByText(/Ek maaş yetkisi tanımlı olmadığından/i)).toBeVisible();
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/04-manager-summary.png`, fullPage: false });
    }

    await page.getByRole('tab', { name: 'Onaylar' }).click();
    await expect(page).toHaveURL(/\/manager\/approvals/);
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/12-approval-center.png`, fullPage: false });
    }

    // Demo rol değiştirici ile İşletme Sahibi
    await page.locator('#demo-role-select').selectOption('owner');
    await expect(page).toHaveURL(/\/owner/);
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/05-owner-overview.png`, fullPage: false });
    }

    await page.getByRole('tab', { name: 'Mağazalar' }).click();
    await expect(page).toHaveURL(/\/owner\/stores/);
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/06-stores.png`, fullPage: false });
    }

    await page.getByRole('tab', { name: 'Personel' }).click();
    await expect(page).toHaveURL(/\/owner\/staff/);
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/07-staff-list.png`, fullPage: false });
    }

    await page.getByRole('tab', { name: 'Raporlar' }).click();
    await expect(page).toHaveURL(/\/owner\/reports/);
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/13-reports.png`, fullPage: false });
    }

    await page.getByRole('tab', { name: 'Diğer' }).click();
    await page.getByRole('button', { name: 'Ayarlar' }).click();
    if (testInfo.project.name === 'iphone-15') {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/14-settings.png`, fullPage: false });
    }
  });

  test('3. Masaüstü ve mobil genişliklerde taşma ve ortalanmış kabuk kontrolü', async ({ page }) => {
    await page.goto('/login');
    const shell = page.getByTestId('mobile-shell');
    await expect(shell).toBeVisible();
    const box = await shell.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.width).toBeLessThanOrEqual(432);
    }

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });

  test('4. Admin paneli ve Türkçe / Arapça (RTL) dil geçişi', async ({ page }) => {
    await page.goto('/login');

    // Login ekranında Arapça'ya geç (RTL doğrulama)
    await page.getByRole('button', { name: /Dil değiştir: العربية/i }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('heading', { name: 'سيرولا للموظفين' })).toBeVisible();

    // Admin olarak giriş yap
    await page.getByRole('button', { name: /Sistem Yöneticisi/i }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { name: 'لوحة مدير النظام' })).toBeVisible();

    // Şirketler ve Kullanıcılar sekmelerini gez
    await page.getByRole('tab', { name: 'الشركات' }).click();
    await expect(page).toHaveURL(/\/admin\/companies/);
    await page.getByRole('tab', { name: 'المستخدمون' }).click();
    await expect(page).toHaveURL(/\/admin\/users/);

    // Ayarlar'dan tekrar Türkçe'ye dön (LTR doğrulama)
    await page.getByRole('tab', { name: 'الإعدادات' }).click();
    await page.getByRole('button', { name: 'Türkçe (TR)' }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.getByRole('heading', { name: 'Platform ve Güvenlik Ayarları' })).toBeVisible();
  });
});
