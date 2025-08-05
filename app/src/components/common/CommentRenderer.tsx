import { getMediaAccessURL } from "@/utilities/uploadUtils/presignUploadMedia";
import { useEffect, useState } from "react";
import { MediaThumbnail, MediaViewer } from "./MediaThumbnail";
import { X } from "lucide-react";

interface CommentRendererProps {
  commentHtml: string;
  className?: string;
  taskId?: string;
}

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


const CommentRenderer: React.FC<CommentRendererProps> = ({ commentHtml, className, taskId }) => {
  const [contentParts, setContentParts] = useState<Array<{
    type: 'text' | 'media';
    content: string | MediaFile;
    id: string;
  }>>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMedia, setSelectedMedia] = useState<MediaFile | null>(null);
  const [loadingMedia, setLoadingMedia] = useState<Set<string>>(new Set());

  useEffect(() => {
    const processComment = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const parts = await parseCommentToParts(commentHtml);
        setContentParts(parts);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to process comment');
      } finally {
        setIsLoading(false);
      }
    };

    processComment();
  }, [commentHtml]);

  const parseCommentToParts = async (html: string): Promise<Array<{
    type: 'text' | 'media';
    content: string | MediaFile;
    id: string;
  }>> => {
    const parts: Array<{
      type: 'text' | 'media';
      content: string | MediaFile;
      id: string;
    }> = [];

    // Find all media elements with their positions
    const mediaElements: Array<{
      start: number;
      end: number;
      mediaParams: MediaFile;
    }> = [];

    const mediaParamsRegex = /data-media-params='([^']*)'/g;
    let match;

    while ((match = mediaParamsRegex.exec(html)) !== null) {
      try {
        const paramsJson = match[1];
        const mediaParams = JSON.parse(paramsJson);

        // Find the full element containing this media-params
        const elementStart = html.lastIndexOf('<', match.index);
        let elementEnd = html.indexOf('>', match.index);

        // Check if it's a self-closing tag or find the closing tag
        const tagMatch = html.substring(elementStart, elementEnd + 1).match(/<(\w+)/);
        if (tagMatch) {
          const tagName = tagMatch[1];
          const closingTag = `</${tagName}>`;
          const closingTagIndex = html.indexOf(closingTag, elementEnd);
          if (closingTagIndex !== -1) {
            elementEnd = closingTagIndex + closingTag.length;
          } else {
            elementEnd = elementEnd + 1; // Self-closing tag
          }
        }

        // Extract additional attributes
        const element = html.substring(elementStart, elementEnd);
        const titleMatch = element.match(/data-title="([^"]*)"/);
        const sizeMatch = element.match(/data-size="([^"]*)"/);

        const mediaFile: MediaFile = {
          farmId: mediaParams.farmId,
          uploadId: mediaParams.uploadId,
          fileName: mediaParams.fileName,
          uploadType: mediaParams.uploadType,
          fileType: mediaParams.fileType,
          title: titleMatch ? titleMatch[1] : mediaParams.title || mediaParams.fileName,
          size: sizeMatch ? sizeMatch[1] : undefined
        };

        mediaElements.push({
          start: elementStart,
          end: elementEnd,
          mediaParams: mediaFile
        });
      } catch (error) {
        console.error('Error parsing media params:', error);
      }
    }

    // Remove duplicates and sort by position
    const uniqueMediaElements = mediaElements.filter((elem, index, arr) => {
      return arr.findIndex(e => e.start === elem.start) === index;
    });
    uniqueMediaElements.sort((a, b) => a.start - b.start);

    let currentPos = 0;
    let partId = 0;

    for (const mediaElement of uniqueMediaElements) {
      // Add text content before this media element
      if (currentPos < mediaElement.start) {
        const textContent = html.substring(currentPos, mediaElement.start);
        const cleanedText = cleanTextContent(textContent);
        if (cleanedText.trim()) {
          parts.push({
            type: 'text',
            content: cleanedText,
            id: `part-${partId++}`
          });
        }
      }

      // Add media element
      parts.push({
        type: 'media',
        content: mediaElement.mediaParams,
        id: `part-${partId++}`
      });

      currentPos = mediaElement.end;
    }

    // Add remaining text content
    if (currentPos < html.length) {
      const textContent = html.substring(currentPos);
      const cleanedText = cleanTextContent(textContent);
      if (cleanedText.trim()) {
        parts.push({
          type: 'text',
          content: cleanedText,
          id: `part-${partId++}`
        });
      }
    }

    return parts;
  };

  const cleanTextContent = (text: string): string => {
    // Remove empty divs and clean up HTML
    return text
      .replace(/<div[^>]*>\s*<\/div>/g, '')
      .replace(/<p>\s*<\/p>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const handleMediaClick = async (media: MediaFile) => {
    const mediaId = media.uploadId;

    if (media.accessUrl) {
      // Already have access URL
      setSelectedMedia(media);
      return;
    }

    // Need to fetch access URL
    setLoadingMedia(prev => new Set(prev).add(mediaId));

    try {
      const accessUrl = await getMediaAccessURL(
        media.farmId,
        media.uploadId,
        media.fileName,
        media.uploadType,
        taskId
      );

      const mediaWithUrl = { ...media, accessUrl };
      setSelectedMedia(mediaWithUrl);

      setContentParts(prev => prev.map(part => {
        if (part.type === 'media' && (part.content as MediaFile).uploadId === mediaId) {
          return { ...part, content: mediaWithUrl };
        }
        return part;
      }));
    } catch (error) {
      console.error('Error fetching media access URL:', error);
    } finally {
      setLoadingMedia(prev => {
        const newSet = new Set(prev);
        newSet.delete(mediaId);
        return newSet;
      });
    }
  };

  if (isLoading) {
    return (
      <div className={`${className} animate-pulse`}>
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
          <div className="flex space-x-4">
            <div className="w-64 h-40 bg-gray-200 rounded-lg"></div>
            <div className="w-64 h-40 bg-gray-200 rounded-lg"></div>
          </div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${className} p-4 bg-red-50 border border-red-200 rounded-lg`}>
        <div className="flex items-center mb-2">
          <X className="w-5 h-5 text-red-500 mr-2" />
          <span className="font-medium text-red-800">
            Error loading content
          </span>
        </div>
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="space-y-4">
        {contentParts.map((part) => {
          if (part.type === 'text') {
            return (
              <div
                key={part.id}
                dangerouslySetInnerHTML={{ __html: part.content as string }}
                className="prose prose-sm max-w-none text-gray-700 leading-relaxed"
              />
            );
          } else {
            const media = part.content as MediaFile;
            const isMediaLoading = loadingMedia.has(media.uploadId);

            return (
              <MediaThumbnail
                key={part.id}
                media={media}
                onClick={() => handleMediaClick(media)}
                isLoading={isMediaLoading}
              />
            );
          }
        })}
      </div>

      {selectedMedia && (
        <MediaViewer
          media={selectedMedia}
          isOpen={!!selectedMedia}
          onClose={() => setSelectedMedia(null)}
        />
      )}
    </div>
  );
};

export default CommentRenderer