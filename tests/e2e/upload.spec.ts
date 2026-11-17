import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test('upload：示例渲染与交互', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const trigger = page.locator('.u-upload__trigger').first();
  await expect(trigger).toBeVisible();
  await expect(trigger).toContainText('点击或拖拽文件到此处');
  await captureStep(page, testInfo, '01-entry');

  await trigger.focus();
  await expect(trigger).toBeFocused();
  const input = page.locator('.u-upload__input').first();
  await expect(input).toHaveAttribute('type', 'file');
  await expect(input).toHaveAttribute('accept', '.png,.jpg,.pdf');
  await captureStep(page, testInfo, '02-result');
  expect(errors).toEqual([]);
});
