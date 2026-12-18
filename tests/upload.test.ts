import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';

import { UUpload } from '../src';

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

  it('accept 支持通配与精确 MIME 类型', async () => {
    const wildcard = mount(UUpload, { props: { accept: 'image/*', multiple: true } });
    await selectFiles(wildcard, [file('a.png', 'image/jpeg')]);
    expect(wildcard.emitted('select')?.[0]?.[0]).toHaveLength(1);

    const exact = mount(UUpload, { props: { accept: 'image/png', multiple: true } });
    await selectFiles(exact, [file('b.png', 'image/png')]);
    expect(exact.emitted('select')?.[0]?.[0]).toHaveLength(1);
  });

  it('文件大小显示为 MB', async () => {
    const wrapper = mount(UUpload, { props: { multiple: true } });
    await selectFiles(wrapper, [file('big.png', 'image/png', 2 * 1024 * 1024)]);
    expect(wrapper.find('.u-upload__size').text()).toBe('2.0 MB');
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
    await trigger.trigger('dragleave');
    expect(trigger.classes()).not.toContain('is-dragging');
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

describe('UUpload controlled state and accessibility', () => {
  it('受控模式下回传包含新文件的新列表', async () => {
    const wrapper = mount(UUpload, { props: { fileList: [], multiple: true } });
    await selectFiles(wrapper, [file('a.png', 'image/png')]);
    const next = wrapper.emitted('update:fileList')?.[0]?.[0] as { name: string }[];
    expect(next).toHaveLength(1);
    expect(next[0]?.name).toBe('a.png');
    expect((wrapper.emitted('change')?.[0]?.[0] as { name: string }[])[0]?.name).toBe('a.png');

    await wrapper.setProps({ fileList: next as never });
    expect(wrapper.find('.u-upload__name').text()).toBe('a.png');
  });

  it('受控模式下移除文件回传剩余列表', async () => {
    const wrapper = mount(UUpload, {
      props: {
        fileList: [
          { uid: '1', name: 'a.png' },
          { uid: '2', name: 'b.png' },
        ],
      },
    });
    await wrapper.find('.u-upload__remove').trigger('click');
    const next = wrapper.emitted('update:fileList')?.[0]?.[0] as { name: string }[];
    expect(next.map((item) => item.name)).toEqual(['b.png']);
  });

  it('showFileList 可隐藏文件列表', () => {
    const wrapper = mount(UUpload, {
      props: { showFileList: false, fileList: [{ uid: '1', name: 'a.png' }] },
    });
    expect(wrapper.find('.u-upload__list').exists()).toBe(false);
    expect(wrapper.emitted('change')).toBeUndefined();
  });

  it('透传原生属性并关联提示', () => {
    const wrapper = mount(UUpload, {
      props: {
        id: 'resume-upload',
        name: 'resume',
        capture: 'user',
        required: true,
        ariaLabel: '上传简历',
        ariaLabelledby: 'resume-label',
      },
      slots: { tip: 'PDF only' },
    });
    const input = wrapper.find('.u-upload__input');
    expect(input.attributes('name')).toBe('resume');
    expect(input.attributes('capture')).toBe('user');
    expect(input.attributes('required')).toBeDefined();
    const trigger = wrapper.find('.u-upload__trigger');
    expect(trigger.attributes('id')).toBe('resume-upload');
    expect(trigger.attributes('aria-label')).toBe('上传简历');
    expect(trigger.attributes('aria-labelledby')).toBe('resume-label');
    expect(trigger.attributes('aria-required')).toBe('true');
    expect(trigger.attributes('aria-describedby')).toBeTruthy();
    expect(wrapper.find('.u-upload__tip').attributes('id')).toBe(
      trigger.attributes('aria-describedby'),
    );
  });

  it('autoUpload 触发 upload，点击文件名触发 preview', async () => {
    const wrapper = mount(UUpload, { props: { autoUpload: true, multiple: true } });
    await selectFiles(wrapper, [file('a.png', 'image/png')]);
    expect(wrapper.emitted('upload')?.[0]?.[0]).toHaveLength(1);
    await wrapper.find('.u-upload__name').trigger('click');
    expect(wrapper.emitted('preview')?.[0]?.[0]).toMatchObject({ name: 'a.png' });
    expect(wrapper.emitted('preview')?.[0]?.[1]).toBe(0);
  });

  it('暴露 open 与原生 input', () => {
    const wrapper = mount(UUpload, { attachTo: document.body });
    const input = wrapper.find('.u-upload__input').element as HTMLInputElement;
    const click = vi.spyOn(input, 'click').mockImplementation(() => undefined);
    const vm = wrapper.vm as unknown as { open: () => void; input: HTMLInputElement | null };
    vm.open();
    expect(click).toHaveBeenCalledOnce();
    expect(vm.input).toBe(input);
    wrapper.unmount();
  });
});
