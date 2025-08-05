export interface MediaFile {
  url: string;
  thumbnail: string;
  title: string;
  type: 'image' | 'video' | 'pdf' | 'docx';
  size?: string;
  duration?: string;
  pages?: string;
  alt?: string;
}

// File validation
export const validateFile = (file: File, type: 'image' | 'video' | 'pdf' | 'docx'): boolean => {
  const maxSizes = {
    image: 5 * 1024 * 1024,
    video: 50 * 1024 * 1024,
    pdf: 10 * 1024 * 1024,
    docx: 10 * 1024 * 1024,
  };

  const allowedTypes = {
    image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    video: ['video/mp4', 'video/webm', 'video/ogg'],
    pdf: ['application/pdf'],
    docx: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
    ],
  };

  if (file.size > maxSizes[type]) {
    throw new Error(`File size too large. Maximum size for ${type} is ${maxSizes[type] / (1024 * 1024)}MB`);
  }

  if (!allowedTypes[type].includes(file.type)) {
    throw new Error(`Invalid file type. Allowed types for ${type}: ${allowedTypes[type].join(', ')}`);
  }

  return true;
};

// "Upload" function using local file address (blob URL)
export const uploadMediaToS3 = async (file: File, type: 'image' | 'video' | 'pdf' | 'docx'): Promise<MediaFile> => {
  // Simulate upload delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Validate file
  validateFile(file, type);

  // Use local blob URL for preview
  const url = URL.createObjectURL(file);

  // For images, use the same blob URL as thumbnail; for others, no thumbnail
  let thumbnail = '';
  if (type === 'image') {
    thumbnail = url;
  } else {
    thumbnail = '';
  }

  // Generate metadata
  const metadata: MediaFile = {
    url,
    thumbnail,
    title: file.name,
    type,
    size: formatFileSize(file.size),
  };

  // Add type-specific metadata
  switch (type) {
    case 'video':
      // Duration is not available until loaded in a video element, so leave blank or mock if needed
      metadata.duration = '';
      break;
    case 'pdf':
      // Page count is not available without parsing PDF, so leave blank or mock if needed
      metadata.pages = '';
      break;
    case 'image':
      metadata.alt = file.name;
      break;
  }

  return metadata;
};

// Helper function to format file size
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// File picker utility
export const openFilePicker = (type: 'image' | 'video' | 'pdf' | 'docx'): Promise<File> => {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = {
      image: 'image/*',
      video: 'video/*',
      pdf: 'application/pdf',
      docx: '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    }[type];

    input.onchange = () => {
      const file = input.files?.[0];
      if (file) {
        resolve(file);
      } else {
        reject(new Error('No file selected'));
      }
    };

    input.oncancel = () => {
      reject(new Error('File selection cancelled'));
    };

    input.click();
  });
}; 