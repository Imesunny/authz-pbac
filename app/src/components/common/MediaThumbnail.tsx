import React from 'react';
import {
  FileText,
  Image,
  Video,
  Download,
  Eye,
  X,
  File,
  Play,
  Maximize2,
  Loader2
} from 'lucide-react';
import './MediaThumbnail.scss';
import './MediaViewer.scss';

interface MediaFile {
  farmId: string;
  uploadId: string;
  fileName: string;
  uploadType: 'task' | 'comment' | 'general';
  fileType: string;
  title?: string;
  size?: string;
  accessUrl?: string;
}

interface MediaViewerProps {
  media: MediaFile;
  isOpen: boolean;
  onClose: () => void;
}

interface MediaThumbnailProps {
  media: MediaFile;
  onClick: () => void;
  isLoading?: boolean;
}

const MediaViewer: React.FC<MediaViewerProps> = ({ media, isOpen, onClose }) => {
  if (!isOpen) return null;

  const renderFullMedia = () => {
    if (media.fileType.startsWith('image/')) {
      return (
        <img
          src={media.accessUrl}
          alt={media.title || media.fileName}
          className="image-viewer"
        />
      );
    }

    if (media.fileType.startsWith('video/')) {
      return (
        <video
          controls
          className="video-viewer"
          autoPlay
        >
          <source src={media.accessUrl} type={media.fileType} />
          Your browser does not support the video tag.
        </video>
      );
    }

    if (media.fileType.includes('pdf')) {
      return (
        <div className="pdf-viewer">
          <iframe
            src={media.accessUrl}
            title={media.title || media.fileName}
          />
        </div>
      );
    }

    // For other file types, show download option
    return (
      <div className="file-download-viewer">
        <File className="file-icon" />
        <h3 className="file-title">
          {media.title || media.fileName}
        </h3>
        <p className="file-description">
          This file type cannot be previewed
        </p>
        <a
          href={media.accessUrl}
          download
          className="download-button"
        >
          <Download className="download-icon" />
          Download File
        </a>
      </div>
    );
  };

  return (
    <div className="media-viewer">
      <div className="viewer-container">
        <button
          onClick={onClose}
          className="close-button"
        >
          <X className="close-icon" />
        </button>
        <div className="content-wrapper">
          {renderFullMedia()}
        </div>
      </div>
    </div>
  );
};


const MediaThumbnail: React.FC<MediaThumbnailProps> = ({ media, onClick, isLoading = false }) => {
  const getIcon = () => {
    if (media.fileType.startsWith('image/')) {
      return <Image className="w-6 h-6" />;
    }
    if (media.fileType.startsWith('video/')) {
      return <Video className="w-6 h-6" />;
    }
    if (media.fileType.includes('pdf')) {
      return <FileText className="w-6 h-6" />;
    }
    if (media.fileType.includes('word') || media.fileType.includes('document')) {
      return <FileText className="w-6 h-6" />;
    }
    return <File className="w-6 h-6" />;
  };

  const getFileTypeLabel = () => {
    if (media.fileType.startsWith('image/')) return 'Image';
    if (media.fileType.startsWith('video/')) return 'Video';
    if (media.fileType.includes('pdf')) return 'PDF';
    if (media.fileType.includes('word') || media.fileType.includes('document')) return 'Document';
    return 'File';
  };

  const getFileTypeClass = () => {
    if (media.fileType.startsWith('image/')) return 'image-file';
    if (media.fileType.startsWith('video/')) return 'video-file';
    if (media.fileType.includes('pdf')) return 'pdf-file';
    if (media.fileType.includes('word') || media.fileType.includes('document')) return 'document-file';
    return 'generic-file';
  };

  const renderThumbnail = () => {
    if (isLoading) {
      return (
        <div className="loading-thumbnail">
          <Loader2 className="spinner" />
        </div>
      );
    }

    if (media.fileType.startsWith('image/') && media.accessUrl) {
      return (
        <div className="image-thumbnail">
          <img
            src={media.accessUrl}
            alt={media.title || media.fileName}
          />
          <div className="hover-overlay">
            <Maximize2 className="maximize-icon" />
          </div>
        </div>
      );
    }

    if (media.fileType.startsWith('video/') && media.accessUrl) {
      return (
        <div className="video-thumbnail">
          <video
            src={media.accessUrl}
            muted
          />
          <div className="play-overlay">
            <Play className="play-icon" />
          </div>
          <div className="hover-overlay">
            <Eye className="eye-icon" />
          </div>
        </div>
      );
    }

    return (
      <div className={`file-thumbnail ${getFileTypeClass()}`}>
        <div className="icon-container">
          {getIcon()}
        </div>
        <span className="file-type-label">
          {getFileTypeLabel()}
        </span>
        {media.size && (
          <span className="file-size">
            {media.size}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="media-thumbnail">
      <div
        onClick={onClick}
        className="thumbnail-container"
      >
        {renderThumbnail()}
        <div className="thumbnail-content">
          <p className="file-name" title={media.title || media.fileName}>
            {media.title || media.fileName}
          </p>
          <div className="file-info">
            <p className="file-type">
              {getFileTypeLabel()}
            </p>
            {/* {media.size && (
              <p className="file-size">
                {media.size}
              </p>
            )} */}
          </div>
        </div>
      </div>
    </div>
  );
};

export { MediaThumbnail, MediaViewer };