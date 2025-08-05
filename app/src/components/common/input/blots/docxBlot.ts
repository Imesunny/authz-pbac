import Quill from 'quill';

const BlockEmbed = Quill.import('blots/block/embed');

class DocxBlot extends BlockEmbed {
  static blotName = 'custom-docx';
  static tagName = 'div';
  static className = 'custom-docx-blot';

  static create(value: any) {
    const node = super.create();
    node.setAttribute('data-url', value.url);
    node.setAttribute('data-title', value.title || '');

    // Inline DOCX preview (if browser supports, else fallback to download link)
    const iframe = document.createElement('iframe');
    iframe.src = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(value.url)}`;
    iframe.style.cssText = `
      width: 320px;
      height: 180px;
      border: 1px solid #ccc;
      border-radius: 4px;
      display: block;
      margin: 8px 0;
      background: white;
    `;
    node.appendChild(iframe);

    return node;
  }

  static value(node: HTMLElement) {
    return {
      url: node.getAttribute('data-url'),
      title: node.getAttribute('data-title'),
    };
  }
}

Quill.register(DocxBlot);