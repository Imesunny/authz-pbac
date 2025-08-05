import Quill from 'quill';

const BlockEmbed = Quill.import('blots/block/embed');

class PdfBlot extends BlockEmbed {
  static blotName = 'custom-pdf';
  static tagName = 'div';
  static className = 'custom-pdf-blot';

  static create(value: any) {
    const node = super.create();
    node.setAttribute('data-url', value.url);
    node.setAttribute('data-title', value.title || '');

    // Inline PDF preview
    const iframe = document.createElement('iframe');
    iframe.src = value.url;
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

Quill.register(PdfBlot);