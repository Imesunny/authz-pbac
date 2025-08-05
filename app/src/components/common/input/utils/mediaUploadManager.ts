import PresignUploadMedia from '@/utilities/uploadUtils/presignUploadMedia';
import ErrorModel from '@/models/error/errorModel';
import { cleanCommentStructure } from '@/utilities/uploadUtils/presignUploadMedia';

export interface MediaFile {
  file: File;
  blobUrl: string;
  type: 'image' | 'video' | 'pdf' | 'docx';
  uploadId?: string;
  fileName?: string;
  fileType?: string;
  uploaded: boolean;
}

export interface UploadedMediaFile {
  fileName: string;
  uploadId: string;
  s3Url: string;
}

export interface MediaFileParams {
  farmId: string;
  uploadId: string;
  fileName: string;
  uploadType: 'task' | 'comment' | 'general';
  fileType: string;
  taskId?: string;
}

export class MediaUploadManager {
  private mediaFiles: Map<string, MediaFile> = new Map();
  private uploadType: 'task' | 'comment' | 'general' = 'general';
  private farmId: string;
  private taskId?: string;

  constructor(uploadType: 'task' | 'comment' | 'general' = 'general', farmId: string, taskId?: string) {
    this.uploadType = uploadType;
    this.farmId = farmId;
    this.taskId = taskId;
  }

  addMediaFile(file: File, type: 'image' | 'video' | 'pdf' | 'docx'): string {
    const blobUrl = URL.createObjectURL(file);
    const mediaFile: MediaFile = {
      file,
      blobUrl,
      type,
      uploaded: false,
    };

    this.mediaFiles.set(blobUrl, mediaFile);
    return blobUrl;
  }

  removeMediaFile(blobUrl: string): void {
    const mediaFile = this.mediaFiles.get(blobUrl);
    if (mediaFile) {
      URL.revokeObjectURL(blobUrl);
      this.mediaFiles.delete(blobUrl);
    }
  }

  getPendingMediaFiles(): MediaFile[] {
    return Array.from(this.mediaFiles.values()).filter(file => !file.uploaded);
  }

  getAllMediaFiles(): MediaFile[] {
    return Array.from(this.mediaFiles.values());
  }

  async uploadPendingMedia(): Promise<UploadedMediaFile[]> {
    const pendingFiles = this.getPendingMediaFiles();
    
    if (pendingFiles.length === 0) {
      return [];
    }

    try {
      const files = pendingFiles.map(mf => mf.file);
      const uploadResults = await PresignUploadMedia(files, this.uploadType, this.farmId, this.taskId);

      if (uploadResults instanceof ErrorModel) {
        throw new Error(`Upload failed: ${uploadResults.exception}`);
      }
      
      if (!Array.isArray(uploadResults)) {
        throw new Error('Upload failed: Unexpected response format');
      }
      
      uploadResults.forEach((result: any, index: number) => {
        const mediaFile = pendingFiles[index];
        if (mediaFile) {
          mediaFile.uploadId = result.uploadId;
          mediaFile.fileName = result.fileName;
          mediaFile.fileType = mediaFile.file.type;
          mediaFile.uploaded = true;

          this.mediaFiles.set(mediaFile.blobUrl, mediaFile);
        }
      });

      return uploadResults;
    } catch (error) {
      throw error;
    }
  }

  updateEditorContent(content: string): string {
    let updatedContent = content;
    
    const blobUrlToParams = new Map<string, MediaFileParams>();
    
    this.mediaFiles.forEach((mediaFile, blobUrl) => {
      if (mediaFile.uploaded && mediaFile.uploadId && mediaFile.fileName) {
        const mediaParams: MediaFileParams = {
          farmId: this.farmId,
          uploadId: mediaFile.uploadId,
          fileName: mediaFile.fileName,
          uploadType: this.uploadType,
          fileType: mediaFile.fileType || mediaFile.file.type,
          taskId: this.taskId,
        };
        blobUrlToParams.set(blobUrl, mediaParams);
      }
    });
    
    const blobUrlRegex = /blob:http:\/\/localhost:\d+\/[a-f0-9-]+/g;
    const blobUrls = updatedContent.match(blobUrlRegex);
    
    if (blobUrls) {
      blobUrls.forEach(blobUrl => {
        const mediaParams = blobUrlToParams.get(blobUrl);
        if (mediaParams) {
          const paramsAttribute = `data-media-params='${JSON.stringify(mediaParams)}'`;
          
          const elementRegex = new RegExp(`(<[^>]*)(src|data-url|data-blob-url)="[^"]*${blobUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^"]*"([^>]*>)`, 'g');
          updatedContent = updatedContent.replace(elementRegex, (_match, prefix, attrName, suffix) => {
            return `${prefix}${attrName}="${blobUrl}" ${paramsAttribute}${suffix}`;
          });
        }
      });
    }
    
    this.mediaFiles.forEach((mediaFile, blobUrl) => {
      if (mediaFile.uploaded && mediaFile.uploadId && mediaFile.fileName) {
        const escapedBlobUrl = blobUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const mediaParams = blobUrlToParams.get(blobUrl);
        
        if (mediaParams) {
          const paramsAttribute = `data-media-params='${JSON.stringify(mediaParams)}'`;
          
          const elementRegex = new RegExp(`(<[^>]*)(src|data-url|data-blob-url)="${escapedBlobUrl}"([^>]*>)`, 'g');
          updatedContent = updatedContent.replace(elementRegex, (match, prefix, attrName, suffix) => {
            if (!match.includes('data-media-params')) {
              return `${prefix}${attrName}="${blobUrl}" ${paramsAttribute}${suffix}`;
            }
            return match;
          });
        }
      }
    });
    
    updatedContent = cleanCommentStructure(updatedContent);
    return updatedContent;
  }

  cleanup(): void {
    this.mediaFiles.forEach((_mediaFile, blobUrl) => {
      URL.revokeObjectURL(blobUrl);
    });
    this.mediaFiles.clear();
  }

  hasPendingUploads(): boolean {
    return this.getPendingMediaFiles().length > 0;
  }

  getUploadProgress(): { uploaded: number; total: number } {
    const allFiles = this.getAllMediaFiles();
    const uploaded = allFiles.filter(f => f.uploaded).length;
    return { uploaded, total: allFiles.length };
  }
} 