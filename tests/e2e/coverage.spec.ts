import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

import type { Page } from '@playwright/test';

const file = (name: string, mimeType: string, content = 'uilo') => ({
  name,
  mimeType,
  buffer: Buffer.from(content),
});

interface TransferEntry {
  name: string;
  type: string;
  content?: string;
}

const createDataTransfer = (page: Page, entries: TransferEntry[]) =>
  page.evaluateHandle((items) => {
    const dataTransfer = new DataTransfer();
    for (const item of items) {
      dataTransfer.items.add(new File([item.content ?? 'uilo'], item.name, { type: item.type }));
    }
    return dataTransfer;
  }, entries);

test('upload：受控校验、事件与列表交互', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?coverage=1');
  await expect(page.locator('#app > *')).not.toHaveCount(0);

  const section = page.locator('#coverage-controlled');
  const input = section.locator('.u-upload__input');
  const items = section.locator('.u-upload__item');

  await input.setInputFiles(file('note.txt', 'text/plain'));
  await expect(section.locator('.coverage-exceed')).toHaveText('type:note.txt');
  await expect(items).toHaveCount(0);
  await expect(section.locator('.coverage-select')).toHaveText('');
  await expect(section.locator('.coverage-change')).toHaveText('');

  await input.setInputFiles([
    file('note.txt', 'text/plain'),
    file('photo.png', 'image/png'),
    file('doc.pdf', 'application/pdf'),
    file('data.json', 'application/json'),
  ]);
  await expect(items).toHaveCount(3);
  await expect(section.locator('.u-upload__name')).toHaveText([
    'photo.png',
    'doc.pdf',
    'data.json',
  ]);
  await expect(section.locator('.u-upload__size')).toHaveText(['4 B', '4 B', '4 B']);
  await expect(section.locator('.coverage-select')).toHaveText(
    'select:photo.png|doc.pdf|data.json',
  );
  await expect(section.locator('.coverage-change')).toHaveText(
    'change:photo.png|doc.pdf|data.json',
  );
  await expect(section.locator('.coverage-exceed')).toHaveText('type:note.txt;type:note.txt');
  await section.scrollIntoViewIfNeeded();
  await captureStep(page, testInfo, '02-validation', {
    selector: '#coverage-controlled .u-upload',
    kind: 'after',
  });

  await input.setInputFiles(file('extra.png', 'image/png'));
  await expect(section.locator('.coverage-exceed')).toContainText('count:extra.png');
  await expect(items).toHaveCount(3);

  await section.locator('.u-upload__name').first().click();
  await expect(section.locator('.coverage-preview')).toHaveText('preview:photo.png@0');

  await section.locator('.u-upload__remove').first().click();
  await expect(section.locator('.coverage-remove')).toHaveText('remove:photo.png@0');
  await expect(items).toHaveCount(2);
  await expect(section.locator('.coverage-change')).toContainText('change:doc.pdf|data.json');
  await expect(section.locator('.u-upload__name')).toHaveText(['doc.pdf', 'data.json']);

  await section.locator('#controlled-append').click();
  await expect(items).toHaveCount(3);
  await expect(section.locator('.u-upload__name').last()).toHaveText('external.json');
  await expect(section.locator('.u-upload__size').last()).toHaveText('2.0 KB');

  await section.locator('#controlled-clear').click();
  await expect(items).toHaveCount(0);

  await input.setInputFiles(file('big.png', 'image/png', 'x'.repeat(2000)));
  await expect(section.locator('.coverage-exceed')).toContainText('size:big.png');
  await expect(items).toHaveCount(0);
  await captureStep(page, testInfo, '03-events', {
    selector: '#coverage-controlled .coverage-exceed',
    kind: 'after',
  });
  expect(errors).toEqual([]);
});

test('upload：禁用状态、拖拽与自定义触发器', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?coverage=1');
  await expect(page.locator('#app > *')).not.toHaveCount(0);

  const disabled = page.locator('#coverage-disabled');
  const disabledTrigger = disabled.locator('.u-upload__trigger');
  await expect(disabledTrigger).toHaveAttribute('aria-disabled', 'true');
  await expect(disabledTrigger).toHaveAttribute('tabindex', '-1');

  const disabledChooser = page
    .waitForEvent('filechooser', { timeout: 500 })
    .then(() => true)
    .catch(() => false);
  await disabledTrigger.click({ force: true });
  expect(await disabledChooser).toBe(false);

  await disabledTrigger.focus();
  const disabledKeyChooser = page
    .waitForEvent('filechooser', { timeout: 500 })
    .then(() => true)
    .catch(() => false);
  await page.keyboard.press('Enter');
  expect(await disabledKeyChooser).toBe(false);

  const disabledTransfer = await createDataTransfer(page, [
    { name: 'disabled.png', type: 'image/png' },
  ]);
  await disabledTrigger.dispatchEvent('dragover', { dataTransfer: disabledTransfer });
  await expect(disabledTrigger).not.toHaveClass(/is-dragging/);
  await disabledTrigger.dispatchEvent('drop', { dataTransfer: disabledTransfer });
  await expect(disabled.locator('.u-upload__item')).toHaveCount(0);
  await expect(disabled.locator('.coverage-disabled-change')).toHaveText('');
  await expect(disabled.locator('.coverage-disabled-exceed')).toHaveText('');

  await disabled.locator('.u-upload__input').dispatchEvent('change');
  await expect(disabled.locator('.coverage-disabled-change')).toHaveText('');
  await expect(disabled.locator('.coverage-disabled-exceed')).toHaveText('');

  const basicTrigger = page.locator('#app .u-upload__trigger');
  await basicTrigger.dispatchEvent('dragover', { dataTransfer: disabledTransfer });
  await expect(basicTrigger).not.toHaveClass(/is-dragging/);
  await basicTrigger.dispatchEvent('drop', { dataTransfer: disabledTransfer });
  await expect(page.locator('#app .u-upload__item')).toHaveCount(0);

  const section = page.locator('#coverage-controlled');
  const controlledTrigger = section.locator('.u-upload__trigger');
  const controlledTransfer = await createDataTransfer(page, [
    { name: 'drop.png', type: 'image/png' },
  ]);
  await controlledTrigger.dispatchEvent('dragover', { dataTransfer: controlledTransfer });
  await expect(controlledTrigger).toHaveClass(/is-dragging/);
  await controlledTrigger.dispatchEvent('dragleave', { dataTransfer: controlledTransfer });
  await expect(controlledTrigger).not.toHaveClass(/is-dragging/);
  await controlledTrigger.dispatchEvent('dragover', { dataTransfer: controlledTransfer });
  await controlledTrigger.dispatchEvent('drop', { dataTransfer: controlledTransfer });
  await expect(controlledTrigger).not.toHaveClass(/is-dragging/);
  await expect(section.locator('.u-upload__item')).toHaveCount(1);
  await expect(section.locator('.u-upload__name')).toHaveText(['drop.png']);
  await expect(section.locator('.coverage-select')).toHaveText('select:drop.png');
  await expect(section.locator('.coverage-change')).toHaveText('change:drop.png');

  const customTrigger = page.locator('#trigger .u-upload__custom-trigger');
  const customTransfer = await createDataTransfer(page, [
    { name: 'custom.pdf', type: 'application/pdf' },
  ]);
  await customTrigger.dispatchEvent('dragover', { dataTransfer: customTransfer });
  await expect(customTrigger).toHaveClass(/is-dragging/);
  await customTrigger.dispatchEvent('dragleave', { dataTransfer: customTransfer });
  await expect(customTrigger).not.toHaveClass(/is-dragging/);
  await customTrigger.dispatchEvent('drop', { dataTransfer: customTransfer });
  await expect(page.locator('#trigger .u-upload__item')).toHaveCount(1);
  await expect(page.locator('#trigger .u-upload__name')).toHaveText('custom.pdf');

  const uncontrolled = page.locator('#coverage-uncontrolled');
  const uncontrolledTransfer = await createDataTransfer(page, [
    { name: 'free-a.pdf', type: 'application/pdf' },
    { name: 'free-b.png', type: 'image/png' },
  ]);
  await uncontrolled
    .locator('.u-upload__trigger')
    .dispatchEvent('drop', { dataTransfer: uncontrolledTransfer });
  await expect(uncontrolled.locator('.u-upload__item')).toHaveCount(2);
  await expect(uncontrolled.locator('.coverage-uncontrolled-select')).toHaveText(
    'select:free-a.pdf|free-b.png',
  );
  await expect(uncontrolled.locator('.coverage-uncontrolled-change')).toHaveText(
    'change:free-a.pdf|free-b.png',
  );
  await section.scrollIntoViewIfNeeded();
  await captureStep(page, testInfo, '04-drag', {
    selector: '#coverage-controlled .u-upload',
    kind: 'after',
  });
  expect(errors).toEqual([]);
});

test('upload：键盘触发文件选择与点击打开', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?coverage=1');
  await expect(page.locator('#app > *')).not.toHaveCount(0);

  const section = page.locator('#coverage-controlled');
  const trigger = section.locator('.u-upload__trigger');
  const items = section.locator('.u-upload__item');

  await trigger.focus();
  await page.keyboard.press('a');
  await expect(items).toHaveCount(0);

  const clickChooser = page.waitForEvent('filechooser');
  await trigger.click();
  await (await clickChooser).setFiles(file('click.png', 'image/png'));
  await expect(items).toHaveCount(1);
  await expect(section.locator('.u-upload__name')).toHaveText(['click.png']);

  await trigger.focus();
  const enterChooser = page.waitForEvent('filechooser');
  await page.keyboard.press('Enter');
  await (await enterChooser).setFiles(file('enter.pdf', 'application/pdf'));
  await expect(items).toHaveCount(2);

  await trigger.focus();
  const spaceChooser = page.waitForEvent('filechooser');
  await page.keyboard.press('Space');
  await (await spaceChooser).setFiles(file('space.json', 'application/json'));
  await expect(items).toHaveCount(3);
  await expect(section.locator('.u-upload__name')).toHaveText([
    'click.png',
    'enter.pdf',
    'space.json',
  ]);
  await section.scrollIntoViewIfNeeded();
  await captureStep(page, testInfo, '05-keyboard', {
    selector: '#coverage-controlled .u-upload',
    kind: 'after',
  });
  expect(errors).toEqual([]);
});

test('upload：MB 级文件大小展示', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?coverage=1');
  await expect(page.locator('#app > *')).not.toHaveCount(0);

  await page.locator('#app .u-upload__input').setInputFiles({
    name: 'large.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(1024 * 1024 + 512 * 1024, 1),
  });
  await expect(page.locator('#app .u-upload__name')).toHaveText('large.png');
  await expect(page.locator('#app .u-upload__size')).toHaveText('1.5 MB');
  await expect(page.locator('#app .u-upload__item')).toHaveCount(1);
  await captureStep(page, testInfo, '06-mb', {
    selector: '#app .u-upload',
    kind: 'after',
  });
  expect(errors).toEqual([]);
});
