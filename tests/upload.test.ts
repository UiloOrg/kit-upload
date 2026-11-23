import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';

import UUpload from '../src/UUpload.vue';

const file = (name: string, type: string, size = 1024): File => {
  const content = new Uint8Array(size);
  return new File([content], name, { type });
};

const selectFiles = async (wrapper: ReturnType<typeof mount>, files: File[]): Promise<void> => {
  const input = wrapper.find('.u-upload__input');
  Object.defineProperty(input.element, 'files', { value: files, configurable: true });
  await input.trigger('change');
};

describe('UUpload', () => {
  it('渲染提示文案与可访问触发区', () => {
    const wrapper = mount(UUpload);
    expect(wrapper.find('.u-upload__trigger').text()).toBe('点击选择文件');
    expect(wrapper.find('.u-upload__trigger').attributes('role')).toBe('button');
    expect(wrapper.find('.u-upload__trigger').attributes('tabindex')).toBe('0');
  });

  it('选择合法文件后加入列表并发出事件', async () => {
    const wrapper = mount(UUpload, { props: { multiple: true } });
    await selectFiles(wrapper, [file('a.png', 'image/png')]);
    expect(wrapper.emitted('select')?.[0]?.[0]).toHaveLength(1);
    expect(wrapper.emitted('change')?.[0]?.[0]).toHaveLength(1);
    expect(wrapper.emitted('update:fileList')?.[0]?.[0]).toHaveLength(1);
    expect(wrapper.find('.u-upload__name').text()).toBe('a.png');
    expect(wrapper.find('.u-upload__size').text()).toBe('1.0 KB');
  });

  it('拒绝类型不匹配的文件', async () => {
    const wrapper = mount(UUpload, { props: { accept: '.png' } });
    await selectFiles(wrapper, [file('a.pdf', 'application/pdf')]);
    expect(wrapper.emitted('exceed')?.[0]).toEqual(['type', expect.any(Array)]);
    expect(wrapper.find('.u-upload__item').exists()).toBe(false);
  });

  it('拒绝超过大小上限的文件', async () => {
    const wrapper = mount(UUpload, { props: { maxSize: 100 } });
    await selectFiles(wrapper, [file('a.png', 'image/png', 200)]);
    expect(wrapper.emitted('exceed')?.[0]?.[0]).toBe('size');
    expect(wrapper.find('.u-upload__item').exists()).toBe(false);
  });

  it('拒绝超过数量上限的文件', async () => {
    const wrapper = mount(UUpload, { props: { maxCount: 1, multiple: true } });
    await selectFiles(wrapper, [file('a.png', 'image/png'), file('b.png', 'image/png')]);
    expect(wrapper.emitted('exceed')?.[0]?.[0]).toBe('count');
    expect(wrapper.findAll('.u-upload__item')).toHaveLength(1);
  });

  it('移除文件并发出事件', async () => {
    const wrapper = mount(UUpload, { props: { multiple: true } });
    await selectFiles(wrapper, [file('a.png', 'image/png')]);
    await wrapper.find('.u-upload__remove').trigger('click');
    expect(wrapper.emitted('remove')?.[0]?.[0]).toMatchObject({ name: 'a.png' });
    expect(wrapper.find('.u-upload__item').exists()).toBe(false);
  });

  it('受控列表优先渲染', () => {
    const wrapper = mount(UUpload, {
      props: { fileList: [{ uid: '1', name: 'x.pdf', size: 2048 }] },
    });
    expect(wrapper.find('.u-upload__name').text()).toBe('x.pdf');
    expect(wrapper.find('.u-upload__size').text()).toBe('2.0 KB');
  });

  it('trigger 插槽替换默认拖拽容器', async () => {
    const wrapper = mount(UUpload, {
      slots: { trigger: '<button type="button" class="custom-trigger">选择</button>' },
      attachTo: document.body,
    });
    expect(wrapper.find('.u-upload__trigger').exists()).toBe(false);
    expect(wrapper.find('.u-upload__custom-trigger').exists()).toBe(true);
    const input = wrapper.find('.u-upload__input').element as HTMLInputElement;
    const click = vi.spyOn(input, 'click').mockImplementation(() => undefined);
    await wrapper.find('.u-upload__custom-trigger').trigger('click');
    expect(click).toHaveBeenCalledOnce();
    wrapper.unmount();
  });

  it('键盘 Enter 打开文件选择', async () => {
    const wrapper = mount(UUpload, { attachTo: document.body });
    const input = wrapper.find('.u-upload__input').element as HTMLInputElement;
    const click = vi.spyOn(input, 'click').mockImplementation(() => undefined);
    await wrapper.find('.u-upload__trigger').trigger('keydown', { key: 'Enter' });
    expect(click).toHaveBeenCalledOnce();
  });

  it('drag=false 时提示改为点击选择并忽略拖拽', async () => {
    const wrapper = mount(UUpload);
    expect(wrapper.find('.u-upload__trigger').text()).toBe('点击选择文件');
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file('a.png', 'image/png'));
    wrapper
      .find('.u-upload__trigger')
      .element.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer }));
    expect(wrapper.find('.u-upload__item').exists()).toBe(false);
  });

  it('拖拽释放后加入文件', async () => {
    const wrapper = mount(UUpload, { props: { drag: true, multiple: true } });
    const trigger = wrapper.find('.u-upload__trigger');
    await trigger.trigger('dragover');
    expect(trigger.classes()).toContain('is-dragging');
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file('a.png', 'image/png'));
    trigger.element.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer }));
    await nextTick();
    expect(wrapper.emitted('select')?.[0]?.[0]).toHaveLength(1);
  });

  it('禁用时不可选择', async () => {
    const wrapper = mount(UUpload, { props: { disabled: true } });
    const input = wrapper.find('.u-upload__input').element as HTMLInputElement;
    const click = vi.spyOn(input, 'click').mockImplementation(() => undefined);
    await wrapper.find('.u-upload__trigger').trigger('click');
    expect(click).not.toHaveBeenCalled();
    expect(wrapper.find('.u-upload__trigger').attributes('tabindex')).toBe('-1');
  });
});
