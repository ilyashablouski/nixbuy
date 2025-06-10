import classNames from 'classnames';
import { ReactNode } from 'react';

import styles from './FileMessage.module.scss'
import { MessageTypeEnum } from '@/app/chat/types';

import FileDocumentIcon from '@/assets/icons/FileDocumentIcon.svg';
import FileIcon from '@/assets/icons/FileIcon.svg';
import FileImageIcon from '@/assets/icons/FileImageIcon.svg';
import FileVideoIcon from '@/assets/icons/FileVideoIcon.svg';

interface IProps {
  className?: string;
  messageType: MessageTypeEnum.IMAGE | MessageTypeEnum.DOCUMENT | MessageTypeEnum.VIDEO | MessageTypeEnum.FILE;
  fileName: string;
  onClick?: () => void;
}

export const FileMessage = ({ className, messageType, fileName, onClick }: IProps) => {

  const fileIcon: { [key: string]: ReactNode } = {
    image: <FileImageIcon />,
    video: <FileVideoIcon />,
    document: <FileDocumentIcon />,
    file: <FileIcon />
  }

  return (
    <div onClick={onClick} className={classNames(styles.loadedFile, className)}>
      {fileIcon[messageType]}
      <p>{fileName}</p>
    </div>
  )
}