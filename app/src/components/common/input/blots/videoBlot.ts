import Logger from '@/utilities/logger';
import Quill from 'quill';

const BlockEmbed = Quill.import('blots/block/embed');

class VideoBlot extends BlockEmbed {
  static blotName = 'custom-video';
  static tagName = 'div';
  static className = 'custom-video-blot';

  static create(value: any) {
    const node = super.create();

    if (!value) {
      return node;
    }
    node.setAttribute('data-url', value.url || '');
    node.setAttribute('data-title', value.title || '');
    if (value.thumbnail) node.setAttribute('data-thumbnail', value.thumbnail);
    if (value.duration) node.setAttribute('data-duration', value.duration);
    if (value.size) node.setAttribute('data-size', value.size);

    let videoUrl = value.url || '';
    // @ts-ignore
    let blobCreated = false;
    
    // Handle both File objects and blob URLs
    if (value.file instanceof File) {
      try {
        videoUrl = URL.createObjectURL(value.file);
        node.setAttribute('data-blob-url', videoUrl);
        node.setAttribute('data-file-name', value.file.name);

        const testVideo = document.createElement('video');
        testVideo.src = videoUrl;
        testVideo.muted = true;
        testVideo.playsInline = true;
        testVideo.preload = 'metadata';
        testVideo.onerror = () => {
          blobCreated = false;
          node.removeAttribute('data-blob-url');
          node.removeAttribute('data-file-name');
          videoUrl = '';
        };
        testVideo.onloadedmetadata = () => {
          blobCreated = true;
        };
      } catch (e) {
        videoUrl = '';
      }
    } else if (value.url && value.url.startsWith('blob:')) {
      // Handle blob URLs passed directly
      videoUrl = value.url;
      node.setAttribute('data-blob-url', videoUrl);
      if (value.title) {
        node.setAttribute('data-file-name', value.title);
      }
    }

    if (videoUrl) {
      const video = document.createElement('video');
      video.src = videoUrl;
      video.controls = true;
      video.style.cssText = `
        max-width: 320px;
        max-height: 180px;
        border-radius: 4px;
        display: block;
        margin: 8px 0;
        background: #000;
      `;
      if (value.thumbnail) {
        video.setAttribute('poster', value.thumbnail);
      }

      video.onerror = function () {
        video.style.display = 'none';
        const fallback = document.createElement('div');
        let debugMsg = 'Video preview is not available (failed to load video)';
        debugMsg += '\n\nDebug info:';
        debugMsg += `\n- src: ${video.src}`;
        debugMsg += `\n- poster: ${video.getAttribute('poster') || 'none'}`;
        debugMsg += `\n- error code: ${video.error ? video.error.code : 'unknown'}`;
        debugMsg += `\n- error message: ${video.error ? video.error.message || 'n/a' : 'n/a'}`;
        debugMsg += `\n- data-url: ${node.getAttribute('data-url')}`;
        debugMsg += `\n- data-blob-url: ${node.getAttribute('data-blob-url') || 'none'}`;
        debugMsg += `\n- data-file-name: ${node.getAttribute('data-file-name') || 'none'}`;
        debugMsg += `\n- userAgent: ${navigator.userAgent}`;
        const debugPre = document.createElement('pre');
        debugPre.textContent = debugMsg;
        debugPre.style.cssText = `
          color: #e74c3c;
          font-size: 12px;
          padding: 8px 0;
          text-align: left;
          background: #fff0f0;
          border-radius: 4px;
          margin: 0;
          white-space: pre-wrap;
          word-break: break-all;
        `;
        fallback.appendChild(debugPre);
        fallback.style.cssText = `
          color: #e74c3c;
          font-size: 14px;
          padding: 12px 0;
          text-align: center;
        `;
        node.appendChild(fallback);
        Logger.debug('[VideoBlot] Video failed to load');
      };

      node.appendChild(video);
    } else if (value.thumbnail) {
      const container = document.createElement('div');
      container.style.cssText = `
        display: inline-block;
        position: relative;
        width: 260px;
        height: 140px;
        margin: 8px 0;
        background: #000;
        border-radius: 4px;
        overflow: hidden;
        border: 1px solid #ddd;
      `;

      const img = document.createElement('img');
      img.src = value.thumbnail;
      img.alt = value.title || 'Video thumbnail';
      img.style.cssText = `
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      `;
      container.appendChild(img);

      const playIcon = document.createElement('div');
      playIcon.innerHTML = '▶';
      playIcon.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0,0,0,0.7);
        color: white;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        pointer-events: none;
      `;
      container.appendChild(playIcon);

      if (value.duration) {
        const durationDiv = document.createElement('div');
        durationDiv.textContent = value.duration;
        durationDiv.style.cssText = `
          position: absolute;
          bottom: 4px;
          right: 4px;
          background: rgba(0,0,0,0.7);
          color: white;
          padding: 2px 4px;
          border-radius: 2px;
          font-size: 10px;
        `;
        container.appendChild(durationDiv);
      }

      node.appendChild(container);
    } else {
      const fallback = document.createElement('div');
      fallback.textContent = 'Video preview is not available';
      fallback.style.cssText = `
        color: #888;
        font-size: 14px;
        padding: 12px 0;
        text-align: center;
      `;
      node.appendChild(fallback);
    }

    return node;
  }

  static value(node: HTMLElement) {
    if (!node) return {};

    const url = node.getAttribute('data-url') || '';
    const title = node.getAttribute('data-title') || '';
    const thumbnail = node.getAttribute('data-thumbnail') || '';
    const duration = node.getAttribute('data-duration') || '';
    const size = node.getAttribute('data-size') || '';
    const blobUrl = node.getAttribute('data-blob-url');
    const fileName = node.getAttribute('data-file-name');

    if (blobUrl && fileName) {
      return {
        url,
        title,
        thumbnail,
        duration,
        size,
        blobUrl,
        fileName,
      };
    }

    return {
      url,
      title,
      thumbnail,
      duration,
      size,
    };
  }
}

if (typeof window !== 'undefined' && typeof Quill !== 'undefined') {
  try {
    Quill.register(VideoBlot);
  } catch (e) {
    Logger.debug('[VideoBlot] VideoBlot already registered');
  }
}

