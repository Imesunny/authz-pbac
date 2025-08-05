import Quill from 'quill';

const BlockEmbed = Quill.import('blots/block/embed');

class ImageBlot extends BlockEmbed {
  static blotName = 'custom-image';
  static tagName = 'div';
  static className = 'custom-image-blot';

  static create(value: any) {
    const node = super.create();

    if (!value) {
      return node;
    }

    node.setAttribute('data-url', value.url || '');
    node.setAttribute('data-thumbnail', value.thumbnail || '');
    node.setAttribute('data-alt', value.alt || '');
    node.setAttribute('data-title', value.title || '');

    const imgSrc = value.thumbnail || value.url || '';
    const alt = value.alt || value.title || 'Image';

    const container = document.createElement('div');
    container.className = 'media-thumbnail-container';
    container.style.cssText = `
      display: inline-block;
      margin: 8px 0;
      cursor: pointer;
      border: 1px solid #ddd;
      border-radius: 4px;
      padding: 4px;
      background: #f9f9f9;
    `;

    if (imgSrc) {
      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = alt;
      img.style.cssText = `
        max-width: 120px;
        max-height: 80px;
        object-fit: cover;
        border-radius: 2px;
      `;

      container.onclick = (e) => {
        e.stopPropagation();
        if (value.url) {
          window.open(value.url, '_blank');
        }
      };

      container.appendChild(img);
    } else {
      const fallback = document.createElement('div');
      fallback.textContent = 'Image preview not available';
      fallback.style.cssText = `
        color: #888;
        font-size: 14px;
        padding: 12px 0;
        text-align: center;
      `;
      container.appendChild(fallback);
    }

    node.appendChild(container);

    return node;
  }

  static value(node: HTMLElement) {
    if (!node) return {};

    return {
      url: node.getAttribute('data-url') || '',
      thumbnail: node.getAttribute('data-thumbnail') || '',
      alt: node.getAttribute('data-alt') || '',
      title: node.getAttribute('data-title') || '',
    };
  }
}

// Defensive: Only register if Quill is available and not SSR
if (typeof window !== 'undefined' && typeof Quill !== 'undefined') {
  try {
    Quill.register(ImageBlot);
  } catch (e) {
    // Ignore if already registered or error on hot reload
  }
}
