import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

const file = (name: string, mimeType: string) => ({
  name,
  mimeType,
  buffer: Buffer.from('uilo'),
});

test('upload：受控列表、触发器、可访问性与事件', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#app > *')).not.toHaveCount(0);
  await captureStep(page, testInfo, '01-entry');

  const basic = page.locator('#app');
  await basic
    .locator('.u-upload__input')
    .setInputFiles([file('a.png', 'image/png'), file('b.jpg', 'image/jpeg')]);
  await expect(basic.locator('.u-upload__item')).toHaveCount(2);
  await expect(basic.locator('.u-upload__name').first()).toHaveText('a.png');
  await basic.locator('.u-upload__remove').first().click();
  await expect(basic.locator('.u-upload__item')).toHaveCount(1);
  await captureStep(page, testInfo, '02-basic');

  const drag = page.locator('#drag');
  await expect(drag.locator('.u-upload__trigger')).toContainText('点击或拖拽文件到此处');
  await drag.locator('.u-upload__input').setInputFiles(file('drag.png', 'image/png'));
  await expect(drag.locator('.u-upload__item')).toHaveCount(1);
  await captureStep(page, testInfo, '03-drag');

  const trigger = page.locator('#trigger');
  const chooserPromise = page.waitForEvent('filechooser');
  await trigger.getByRole('button', { name: '选择文件' }).click();
  const chooser = await chooserPromise;
  await chooser.setFiles(file('custom.png', 'image/png'));
  await expect(trigger.locator('.u-upload__item')).toHaveCount(1);
  await captureStep(page, testInfo, '04-trigger');

  const accessibility = page.locator('#accessibility');
  const resumeInput = accessibility.locator('.u-upload__input');
  const resumeTrigger = accessibility.locator('.u-upload__trigger');
  await expect(resumeInput).toHaveAttribute('name', 'resume');
  await expect(resumeInput).toHaveAttribute('required', '');
  await expect(resumeTrigger).toHaveAttribute('aria-labelledby', 'resume-label');
  await expect(resumeTrigger).toHaveAttribute('aria-describedby', 'resume-hint');
  await resumeInput.setInputFiles(file('resume.pdf', 'application/pdf'));
  await expect(accessibility.locator('.demo-hint')).toHaveText('已选择 1 个文件。');
  await expect(accessibility.locator('.u-upload__list')).toHaveCount(0);
  await captureStep(page, testInfo, '05-accessibility');

  const auto = page.locator('#auto-upload');
  await auto.locator('.u-upload__input').setInputFiles(file('auto.png', 'image/png'));
  await expect(auto.locator('.demo-hint').first()).toHaveText('已触发上传：auto.png');
  await auto.locator('.u-upload__name').click();
  await expect(auto.locator('.demo-hint').nth(1)).toHaveText('预览：auto.png');
  await captureStep(page, testInfo, '06-auto-upload');

  expect(errors).toEqual([]);
});
