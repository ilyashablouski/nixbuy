import { ChangeEvent } from "react";

import { MessageTypeEnum } from "../types";

export const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/avi',
  'video/mov',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/mpeg',
  'audio/webm',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain'
];

export const MAX_FILE_SIZES = {
  image: 10 * 1024 * 1024,     // 10MB
  video: 100 * 1024 * 1024,   // 100MB
  voice: 5 * 1024 * 1024,     // 5MB
  document: 20 * 1024 * 1024, // 20MB
  file: 50 * 1024 * 1024      // 50MB 
};

export const checkFileSize = (event: ChangeEvent<HTMLInputElement>) => {
  const target = (event.target as HTMLInputElement);
  const { files } = target;

  const filesArray = Array.from(files as FileList);

  if (filesArray?.length) {
    const fileSize = filesArray[0].size;
    const type = getFileMessageType(filesArray[0].type);

    if (fileSize > MAX_FILE_SIZES[type]) {
      return false;
    }

    return true;
  }
}

const fileLinkToDataUri = async (fileUrl: string) => {
  try {
    const response = await fetch(fileUrl);
    if (!response.ok) {
      console.error(`HTTP error! status: ${response.status}`);
    }
    return await response.blob();
  } catch (error) {
    console.error('Error fetching file:', error);
    return null;
  }
}

export const downloadFile = (fileUrl: string, fileName: string) => {
  fileLinkToDataUri(fileUrl!)
    .then(blob => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    });
}

export const prepareAudioForUpload = (blob: Blob, duration: number) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const base64 = reader.result as string;

      resolve({
        buffer: base64.split(',')[1],
        originalName: "Голосовое сообщение",
        mimeType: 'audio/mp3',
        duration
      });
    };

    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export const prepareFileForUpload = (file: File) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const base64 = reader.result as string;

      resolve({
        buffer: base64.split(',')[1],
        originalName: file.name,
        mimeType: file.type,
        size: file.size
      });
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const getFileMessageType = (fileType: string) => {
  if (fileType.startsWith('image/')) return MessageTypeEnum.IMAGE;
  else if (fileType.startsWith('video/')) return MessageTypeEnum.VIDEO;
  else if ([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ].includes(fileType)) return MessageTypeEnum.DOCUMENT;
  else return MessageTypeEnum.FILE;
}