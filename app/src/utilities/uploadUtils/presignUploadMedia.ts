import PresignResponseModel from "@/models/PresignResponseModel";
import ErrorModel from "@/models/error/errorModel";
import api from "../api";
import { putToModel } from "../effectUtility";
import { getMimeTypeFromName } from "../nameUtils";
import { get } from "../httpClient";
import Logger from "../logger";

const calculateSHA256 = async (file: any) => {
  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hashHex;
};

async function getHashCode(file: any) {
  const hash = await calculateSHA256(file);
  const fileType = getMimeTypeFromName(file);

  return {
    fileName: file.name,
    sha256: hash.toString(),
    contentType: fileType,
    size: file.size,
  };
}

async function uploadFileToS3(presignedUrl: string, file: File): Promise<void> {
  const response = await fetch(presignedUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': file.type,
    },
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`);
  }
}

async function uploadMediaByPresignLinks(payload: any, file: any) {
  await uploadFileToS3(payload.url, file);
}

async function getMediaPreSignURL(
  files: any,
  uploadType: 'task' | 'comment' | 'general',
  originalFiles: any,
  farmId: string,
  taskId?: string
) {
  const preUploadPayload: any = {
    files,
    uploadType,
    farmId,
  };
  
  if (taskId && taskId.trim() !== '' && taskId !== 'undefined') {
    preUploadPayload.taskId = taskId;
  }

  try {
    const preUploadResponse: any = await putToModel(
      PresignResponseModel,
      api.MEDIA_UPLOAD,
      preUploadPayload
    );

    if (preUploadResponse instanceof ErrorModel) {
      Logger.error('getMediaPreSignURL Error response:' + String(preUploadResponse));
      return preUploadResponse;
    }

    const uploadPromises = preUploadResponse.payload.map((response: any, index: number) => {
      const file = originalFiles[index];
      if (!file) {
        throw new Error(`No original file found for index ${index}`);
      }
      
      return uploadMediaByPresignLinks(response, file);
    });

    await Promise.all(uploadPromises);
    
    return preUploadResponse.payload.map((response: any, index: number) => {
      const originalFile = originalFiles[index];
      const fileExtension = getFileExtensionFromMimeType(originalFile.type);
      const s3FileName = `${response.uploadId}${fileExtension}`;
      
      return {
        fileName: s3FileName,
        uploadId: response.uploadId,
        s3Url: response.metadata.s3Url || response.url,
      };
    });
  } catch (error :any) {
    Logger.error(error);
    throw error;
  }
}

function getFileExtensionFromMimeType(mimeType: string): string {
  const mimeToExtension: { [key: string]: string } = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'image/svg+xml': '.svg',
    'video/mp4': '.mp4',
    'video/avi': '.avi',
    'video/mov': '.mov',
    'video/wmv': '.wmv',
    'video/flv': '.flv',
    'video/webm': '.webm',
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.ms-excel': '.xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'application/vnd.ms-powerpoint': '.ppt',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
    'text/plain': '.txt',
    'application/zip': '.zip',
    'application/x-rar-compressed': '.rar',
  };
  
  return mimeToExtension[mimeType] || '.bin';
}

async function processMediaFile(file: any) {
  return await getHashCode(file);
}

export default async function PresignUploadMedia(
  files: any,
  uploadType: 'task' | 'comment' | 'general' = 'general',
  farmId: string,
  taskId?: string
) {
  const uploadPromises = files.map((file: any) => processMediaFile(file));
  const filesWithSha256 = await Promise.all(uploadPromises);
  const uploadResults = await getMediaPreSignURL(filesWithSha256, uploadType, files, farmId, taskId);
  
  return uploadResults;
}

export async function getMediaAccessURL(
  farmId: string,
  uploadId: string,
  fileName: string,
  uploadType: 'task' | 'comment' | 'general' = 'general',
  taskId?: string
): Promise<string> {
  const params: Record<string, string> = {
    farmId,
    uploadId,
    fileName,
    uploadType,
  };
  
  if (taskId) {
    params.taskId = taskId;
  }

  const response = await get(api.MEDIA_ACCESS_URL, params);

  if (response instanceof ErrorModel) {
    throw new Error(`Failed to get access URL: ${response.exception}`);
  }

  return response.data.accessUrl;
}

export async function renderCommentWithAccessURLs(commentHtml: string, taskId?: string): Promise<string> {
  let renderedContent = commentHtml;
  const mediaParamsRegex = /data-media-params='([^']*)'/g;
  const matches = [...renderedContent.matchAll(mediaParamsRegex)];
  
  for (const match of matches) {
    try {
      const paramsJson = match[1];
      const mediaParams = JSON.parse(paramsJson);
      
      const accessUrl = await getMediaAccessURL(
        mediaParams.farmId,
        mediaParams.uploadId,
        mediaParams.fileName,
        mediaParams.uploadType,
        mediaParams.taskId || taskId || undefined
      );
      
      const elementStart = renderedContent.indexOf(match[0]);
      const elementEnd = renderedContent.indexOf('>', elementStart);
      
      if (elementStart !== -1 && elementEnd !== -1) {
        const element = renderedContent.substring(elementStart, elementEnd);
        const fileType = mediaParams.fileType || '';
        const fileName = mediaParams.fileName || '';
        const title = mediaParams.title || fileName;
        
        let updatedElement = '';
        
        if (fileType.startsWith('image/')) {
          updatedElement = `<img src="${accessUrl}" alt="${title}" style="max-width: 100%; height: auto; border-radius: 4px; margin: 8px 0;" />`;
        } else if (fileType.startsWith('video/')) {
          updatedElement = `<video controls style="max-width: 100%; height: auto; border-radius: 4px; margin: 8px 0;">
            <source src="${accessUrl}" type="${fileType}">
            Your browser does not support the video tag.
          </video>`;
        } else if (fileType.includes('pdf')) {
          updatedElement = `<div style="margin: 8px 0;">
            <iframe src="${accessUrl}" width="100%" height="400px" style="border: 1px solid #ddd; border-radius: 4px;"></iframe>
            <div style="margin-top: 4px;">
            </div>
          </div>`;
        } else if (fileType.includes('word') || fileType.includes('docx') || fileType.includes('document')) {
          updatedElement = `<div style="margin: 8px 0; padding: 12px; border: 1px solid #d9d9d9; border-radius: 4px; background-color: #fafafa;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 24px;">📄</span>
              <div style="flex: 1;">
                <div style="font-weight: 500; color: #262626;">${title}</div>
                <div style="font-size: 12px; color: #8c8c8c;">Document</div>
              </div>
              <a href="${accessUrl}" target="_blank" rel="noopener noreferrer" 
                 style="padding: 4px 12px; background-color: #1890ff; color: white; text-decoration: none; border-radius: 4px; font-size: 12px;">
                Download
              </a>
            </div>
          </div>`;
        } else {
          updatedElement = `<div style="margin: 8px 0; padding: 12px; border: 1px solid #d9d9d9; border-radius: 4px; background-color: #fafafa;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 24px;">📎</span>
              <div style="flex: 1;">
                <div style="font-weight: 500; color: #262626;">${title}</div>
                <div style="font-size: 12px; color: #8c8c8c;">File</div>
              </div>
              <a href="${accessUrl}" target="_blank" rel="noopener noreferrer" 
                 style="padding: 4px 12px; background-color: #1890ff; color: white; text-decoration: none; border-radius: 4px; font-size: 12px;">
                Download
              </a>
            </div>
          </div>`;
        }
        
        const fullElementRegex = new RegExp(`<[^>]*data-media-params='[^']*'[^>]*>.*?</[^>]*>`, 's');
        const fullElementMatch = renderedContent.match(fullElementRegex);
        
        if (fullElementMatch) {
          renderedContent = renderedContent.replace(fullElementMatch[0], updatedElement);
        } else {
          renderedContent = renderedContent.replace(element, updatedElement);
        }
      }
    } catch (error: any) {
      Logger.error('Error processing media params:' + String(error));
      const elementRegex = new RegExp(`<[^>]*data-media-params='[^']*'[^>]*>.*?</[^>]*>`, 's');
      renderedContent = renderedContent.replace(elementRegex, '');
    }
  }
  
  return renderedContent;
}

export function cleanCommentStructure(commentHtml: string): string {
  let cleanedContent = commentHtml;
  
  const blobUrlRegex = /blob:http:\/\/localhost:\d+\/[a-f0-9-]+/g;
  cleanedContent = cleanedContent.replace(blobUrlRegex, '');
  
  cleanedContent = cleanedContent.replace(/<[^>]*>\s*<\/[^>]*>/g, '');
  
  cleanedContent = cleanedContent.replace(/\s*data-blob-url="[^"]*"/g, '');
  
  cleanedContent = cleanedContent.replace(/\s*data-url="blob:[^"]*"/g, '');
  
  cleanedContent = cleanedContent.replace(/\s+/g, ' ').trim();
  
  return cleanedContent;
} 

export function parseMediaParameters(commentHtml: string): Array<{
  farmId: string;
  uploadId: string;
  fileName: string;
  uploadType: string;
  fileType: string;
  taskId?: string;
  title?: string;
  size?: string;
}> {
  const mediaParams: Array<{
    farmId: string;
    uploadId: string;
    fileName: string;
    uploadType: string;
    fileType: string;
    taskId?: string;
    title?: string;
    size?: string;
  }> = [];
  
  const mediaParamsRegex = /data-media-params='([^']*)'/g;
  const matches = [...commentHtml.matchAll(mediaParamsRegex)];
  
  for (const match of matches) {
    try {
      const paramsJson = match[1];
      const mediaParamsObj = JSON.parse(paramsJson);
      
      const elementStart = commentHtml.indexOf(match[0]);
      const elementEnd = commentHtml.indexOf('>', elementStart);
      
      let title = mediaParamsObj.title || mediaParamsObj.fileName;
      let size = '';
      
      if (elementStart !== -1 && elementEnd !== -1) {
        const element = commentHtml.substring(elementStart, elementEnd);
        
        const titleMatch = element.match(/data-title="([^"]*)"/);
        if (titleMatch) {
          title = titleMatch[1];
        }
        
        const sizeMatch = element.match(/data-size="([^"]*)"/);
        if (sizeMatch) {
          size = sizeMatch[1];
        }
      }
      
      mediaParams.push({
        farmId: mediaParamsObj.farmId,
        uploadId: mediaParamsObj.uploadId,
        fileName: mediaParamsObj.fileName,
        uploadType: mediaParamsObj.uploadType,
        fileType: mediaParamsObj.fileType,
        taskId: mediaParamsObj.taskId,
        title,
        size
      });
    } catch (error: any) {
    }
  }
  
  return mediaParams;
}

export async function getMediaAccessURLs(commentHtml: string, taskId?: string): Promise<Array<{
  originalParams: any;
  accessUrl: string;
  title: string;
  fileType: string;
}>> {
  const mediaParams = parseMediaParameters(commentHtml);
  const accessUrls = [];
  
  for (const params of mediaParams) {
    try {
      const accessUrl = await getMediaAccessURL(
        params.farmId,
        params.uploadId,
        params.fileName,
        params.uploadType as 'task' | 'comment' | 'general',
        params.taskId || taskId
      );
      
      accessUrls.push({
        originalParams: params,
        accessUrl,
        title: params.title || params.fileName,
        fileType: params.fileType
      });
    } catch (error: any) {
      Logger.error(error);
    }
  }
  
  return accessUrls;
} 