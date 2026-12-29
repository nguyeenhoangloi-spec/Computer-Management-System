import { expect, test } from '@playwright/test';

const VIEWPORTS = [320, 375, 768, 1024, 1440];

test.describe('QLTSBV Giao dien macOS 27 & Responsive', () => {
  test('Trang dang nhap hien thi gon theo chuan macOS 27, tuong tac va khong tran ngang', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/dang-nhap');
    await expect(page.getByRole('heading', { name: 'Đăng nhập', exact: true })).toBeVisible();
    await expect(page.getByLabel('Tên đăng nhập', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Mật khẩu', { exact: true })).toBeVisible();

    // Kiem tra an/hien mat khau
    const passInput = page.locator('#matKhau');
    await expect(passInput).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Hiển thị mật khẩu' }).click();
    await expect(passInput).toHaveAttribute('type', 'text');

    // Kiem tra validation khi submit rong
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
    await expect(page.locator('#tenDangNhap-error')).toBeVisible();

    // Kiem tra khong tran ngang tren 320, 375, 768, 1024, 1440
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow).toBe(false);
    }

    expect(consoleErrors).toEqual([]);
  });

  test('Trang quen mat khau giai thich ngan gon dung trong tam', async ({ page }) => {
    await page.goto('/quen-mat-khau');
    await expect(
      page.getByRole('heading', { name: 'Khôi phục truy cập', exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Quay lại đăng nhập' })).toBeVisible();
  });
});
