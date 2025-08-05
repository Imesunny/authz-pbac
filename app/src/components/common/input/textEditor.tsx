import React, { useEffect, useState, useRef, useMemo, useCallback } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import "./style.scss";

import "./blots/imageBlot";
import "./blots/videoBlot";
import "./blots/pdfBlot";
import "./blots/docxBlot";

import { openFilePicker } from "./utils/mediaUploadHandler";
import { MediaUploadManager } from "./utils/mediaUploadManager";

const CustomToolbar = () => (
  <div id="toolbar">
    <span className="ql-formats">
      <select className="ql-font"></select>
      <select className="ql-size"></select>
    </span>
    <span className="ql-formats">
      <button className="ql-bold"></button>
      <button className="ql-italic"></button>
      <button className="ql-underline"></button>
      <button className="ql-strike"></button>
    </span>
    <span className="ql-formats">
      <select className="ql-color"></select>
    </span>
    <span className="ql-formats">
      <button className="ql-list" value="ordered"></button>
      <button className="ql-list" value="bullet"></button>
    </span>
    <span className="ql-formats">
      <button className="ql-direction" value="rtl"></button>
      <select className="ql-align"></select>
    </span>
    <span className="ql-formats">
      <button className="ql-link"></button>
      <button className="ql-image"></button>
    </span>
    <span className="ql-formats">
      <button className="ql-video" type="button">🎥</button>
      <button className="ql-pdf" type="button">📄</button>
      <button className="ql-docx" type="button">📝</button>
    </span>
  </div>
);

const createMediaHandler = (
  type: 'image' | 'video' | 'pdf' | 'docx',
  uploadManager: MediaUploadManager
) => {
  return async function (this: any) {
    try {
      const file = await openFilePicker(type);
      if (!file) {
        return;
      }

      const blobUrl = uploadManager.addMediaFile(file, type);

      const mediaData = {
        url: blobUrl,
        thumbnail: type === 'image' ? blobUrl : '',
        title: file.name,
        duration: '',
        size: formatFileSize(file.size),
        file,
      };

      const quill = this.quill;
      if (!quill) {
        return;
      }

      quill.focus();

      let range = quill.getSelection();
      let index =
        range && typeof range.index === 'number' && range.index >= 0
          ? range.index
          : Math.max(0, quill.getLength() - 1);

      index = Math.min(index, quill.getLength());

      const insertMedia = (insertIndex: number) => {
        quill.insertEmbed(insertIndex, `custom-${type}`, mediaData);
        quill.setSelection(insertIndex + 1);
        setTimeout(() => quill.focus(), 100);
      };

      try {
        insertMedia(index);
      } catch (insertError) {
        Logger.error('[TextEditor] Error inserting media at index' + index + ' ' + insertError);
        try {
          const endIndex = quill.getLength();
          insertMedia(endIndex);
        } catch (fallbackError) {
          Logger.error('[TextEditor] Fallback insert also failed' + fallbackError);
        }
      }
    } catch (error) {
      Logger.error('[TextEditor] Failed to add ' + type + ': ' + error);
    }
  };
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

interface TextEditorProps extends ReactQuill.ReactQuillProps {
  value?: string;
  onChange?: (value: string) => void;
  uploadType?: 'task' | 'comment' | 'general';
  farmId?: string;
  taskId?: string;
  onMediaUploadManagerReady?: (manager: MediaUploadManager) => void;
}

import Logger from "@/utilities/logger";

const TextEditor: React.FC<TextEditorProps> = ({
  value,
  onChange,
  uploadType = "general",
  farmId,
  taskId,
  onMediaUploadManagerReady,
  ...props
}) => {
  const [uploadManager] = useState(() => {
    try {
      return new MediaUploadManager(uploadType, farmId || "", taskId);
    } catch (err:any) {
      Logger.error(err);
      throw err;
    }
  });

  const quillRef = useRef<any>(null);
  const [isEditorReady, setIsEditorReady] = useState(false);

  useEffect(() => {
    if (onMediaUploadManagerReady && uploadManager) {
      try {
        onMediaUploadManagerReady(uploadManager);
      } catch (err:any) {
        Logger.error(err);
      }
    }
  }, [uploadManager, onMediaUploadManagerReady]);

  useEffect(() => {
    const initializeEditor = () => {
      try {
        const toolbarContainer = document.getElementById('toolbar');
        if (!toolbarContainer) {
          return;
        }
        
        setIsEditorReady(true);
      } catch (error) {
        setTimeout(initializeEditor, 100);
      }
    };

    initializeEditor();

    return () => {
      setIsEditorReady(false);
    };
  }, []);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: "#toolbar",
        handlers: {
          image: createMediaHandler("image", uploadManager),
          video: createMediaHandler("video", uploadManager),
          pdf: createMediaHandler("pdf", uploadManager),
          docx: createMediaHandler("docx", uploadManager),
        },
      },
    }),
    [uploadManager]
  );

  const handleChange = useCallback(
    (content: string) => {
      if (onChange) onChange(content);
    },
    [onChange]
  );

  return (
    <div className="text-editor-container">
      <CustomToolbar />
      {isEditorReady ? (
        <ReactQuill
          ref={quillRef}
          modules={modules}
          formats={formats}
          value={value}
          onChange={handleChange}
          preserveWhitespace={true}
          {...props}
        />
      ) : (
        <div style={{ 
          minHeight: '200px', 
          border: '1px solid #d9d9d9', 
          borderRadius: '6px',
          padding: '12px',
          backgroundColor: '#fafafa',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          Loading editor...
        </div>
      )}
    </div>
  );
};

const formats = [
  'header', 'font', 'size',
  'bold', 'italic', 'underline', 'strike', 'blockquote',
  'list', 'bullet', 'indent',
  'link', 'image', 'video',
  'color', 'background',
  'align', 'direction',
  'custom-image', 'custom-video', 'custom-pdf', 'custom-docx'
];

export default TextEditor;
