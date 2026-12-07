import { normalizeSearch } from './language.js';

// 所有文字通过 textContent 注入；原生 dialog 只提供焦点与模态语义，外观由站点控制。
export function askDialog({ title, description, value, confirmText = '确定', danger = false, requiredText }) {
  return new Promise(resolve => {
    const previous = document.activeElement;
    const dialog = document.createElement('dialog');
    dialog.className = 'site-dialog';
    const form = document.createElement('form'); form.method = 'dialog';
    const heading = document.createElement('h2'); heading.textContent = title;
    const message = document.createElement('p');
    if (Array.isArray(description)) {
      for (const part of description) {
        if (typeof part === 'string') message.append(document.createTextNode(part));
        else { const literal = document.createElement('span'); literal.setAttribute('data-no-localize', ''); literal.textContent = part.literal; message.append(literal); }
      }
    } else message.textContent = description;
    const headingId = 'dialog-title-' + Math.random().toString(36).slice(2);
    heading.id = headingId; message.id = headingId + '-description'; dialog.setAttribute('aria-labelledby', headingId); dialog.setAttribute('aria-describedby', message.id);
    form.append(heading, message);
    let input;
    if (value !== undefined || requiredText) {
      const label = document.createElement('label'); label.className = 'dialog-label';
      label.textContent = requiredText ? '请输入“' + requiredText + '”以确认' : '名称或路径';
      input = document.createElement('input'); input.type = 'text'; input.value = value || ''; input.autocomplete = 'off'; input.maxLength = 200;
      label.append(input); form.append(label);
    }
    const actions = document.createElement('div'); actions.className = 'dialog-actions';
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'outlined-button'; cancel.textContent = '取消';
    const confirm = document.createElement('button'); confirm.type = 'submit'; confirm.className = danger ? 'filled-button dialog-danger' : 'filled-button'; confirm.textContent = confirmText;
    const confirmed = () => !requiredText || input.value === requiredText || normalizeSearch(input.value) === requiredText;
    if (requiredText) { confirm.disabled = true; input.addEventListener('input', () => { confirm.disabled = !confirmed(); }); }
    actions.append(cancel, confirm); form.append(actions); dialog.append(form); document.body.append(dialog);
    let result = null;
    cancel.addEventListener('click', () => dialog.close());
    form.addEventListener('submit', event => { event.preventDefault(); if (!confirmed()) return; result = requiredText || (input ? input.value : true); dialog.close(); });
    dialog.addEventListener('close', () => { dialog.remove(); if (previous?.isConnected) previous.focus(); resolve(result); }, { once: true });
    dialog.showModal(); (input || cancel).focus(); if (input && value) input.select();
  });
}
