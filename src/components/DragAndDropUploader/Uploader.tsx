import classNames from "classnames";
import Image from "next/image";
import { ChangeEvent, useRef, useState } from "react"

import { ImageButtons } from "./components/ImageButtons";
import styles from './Uploader.module.scss'
import useWindowWidth from "@/hooks/useWindowWidth";

import CameraIcon from "@/assets/icons/CameraIcon.svg";

type TFileData = {
    file: string | ArrayBuffer | null;
    name: string;
    size: number;
}

interface IProps {
    onChangeValue: (data: File[], isChanging: boolean) => void;
}

export const Uploader = ({ onChangeValue }: IProps) => {
    const [imageError, setImageError] = useState<string | null>(null);
    const [images, setImages] = useState<TFileData[]>([]);
    const [loadedFiles, setLoadedFiles] = useState<File[]>([]);

    const windowWidth = useWindowWidth();

    const filesSize = useRef<number>(0);

    const checkMimeType = (event: ChangeEvent<HTMLInputElement>) => {
        const target = (event.target as HTMLInputElement);
        const { files } = target;
        // const errors = "";

        const types = ["image/png", "image/jpg", "image/jpeg", "image/svg+xml"];
        const filesArray = Array.from(files as FileList);

        if (files?.length) {
            const wrongFiles = filesArray.filter((file) => !types.includes(file.type))
            if (wrongFiles.length) {
                target.value = "";
                return false;
            }

            return true
            // for (let x = 0; x < files.length; x += 1) {
            //     if (types.every((type) => files[x].type !== type)) {
            //         errors += `${files[x].name} is not a supported format\n`;
            //     }
            // }
        }

        // if (errors !== "") {
        //     target.value = "";
        //     setImageError(errors);
        //     return false;
        // }
        // return true;
    }

    const isSizeValid = (event: ChangeEvent<HTMLInputElement>) => {
        const target = (event.target as HTMLInputElement);
        const { files } = target;
        const filesArray = Array.from(files as FileList);

        const size = filesArray.reduce((acc, file) => acc + file.size, 0);
        filesSize.current += size;

        if (filesSize.current > 2_097_152) {
            target.value = "";
            setImageError("Размер загруженных файлов превысил 2МБ");
            return false
        }

        setImageError(null)
        return true;
    }

    const isValid = () => {

        const size = images.reduce((acc, file) => acc + file.size, 0);

        if (size > 2_097_152) {
            setImageError("Размер загруженных файлов превысил 2МБ");
            return false
        }

        setImageError(null)
        return true;
    }

    const onChangeSelection = (event: ChangeEvent<HTMLInputElement>) => {
        if (checkMimeType(event)) {
            const target = (event.target as HTMLInputElement);
            const { files } = target;
            const filesArray = Array.from(files as FileList);

            if (images.length + filesArray.length <= 5) {
                filesArray.forEach((file) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        const result = {
                            file: reader.result,
                            size: file.size,
                            name: file.name
                        };
                        setImageError(null);
                        setImages((prev) => [...prev, result]);
                    };

                    reader.readAsDataURL(file as Blob);
                });

                setLoadedFiles((prev) => [...prev, ...filesArray]);

                onChangeValue(filesArray, true);
            } else {
                target.files = null;
                return;
            }
        }
    }

    const handleDeleteImage = (name: string) => {
        if (images.length) {
            const newImages = images.filter((image) => image.name !== name);
            const newFiles = loadedFiles.filter((file) => file.name !== name);
            setImages(() => [...newImages]);
            setLoadedFiles(() => [...newFiles]);
            onChangeValue(newFiles, false)
        }
    }

    const renderImages = () => {
        if (images.length) {
            return images.map((image, ind) => {
                return (
                    <div key={ind} className={styles.imageContainer}>
                        <ImageButtons onDelete={() => handleDeleteImage(image.name)} />
                        <Image
                            className={styles.image}
                            src={image.file as string}
                            alt={image.name}
                            width={windowWidth && windowWidth > 768 - 0.2 ? 180 : 152}
                            height={windowWidth && windowWidth > 768 - 0.2 ? 96 : 84}
                        />
                    </div>
                )
            })
        }
    }

    const renderUploaderContent = () => {
        if (images.length) {
            return (
                <>
                    <CameraIcon />
                    <p className={styles.addPhotoLabel}>Добавить фото</p>
                </>
            )
        }

        const label = windowWidth && windowWidth > 768 - 0.2 ?
            "Нажмите или перетащите, чтобы загрузить фото" :
            "Нажмите, чтобы загрузить фото"

        return (
            <>
                <CameraIcon />
                <p className={styles.label}>{label}</p>
                <p className={styles.filesFormats}>SVG, PNG, JPG (MAX. 2 мб)</p>
            </>
        )
    }

    return (
        <div>
            <div className={styles.countLabel}>Загружено {images.length} из 5</div>
            <div className={styles.container}>
                {renderImages()}
                {images.length < 5 && (
                    <div className={classNames(
                        styles.uploader,
                        { [styles.uploaderWithImg]: images.length > 0 },
                    )}>
                        <input
                            type="file"
                            name="file"
                            id="file"
                            className={styles.input}
                            onChange={onChangeSelection}
                            accept="image/png, image/jpg, image/jpeg, image/svg+xml"
                            multiple
                        />
                        <div>
                            <div className={styles.uploaderContent}>
                                {renderUploaderContent()}
                            </div>
                        </div>
                    </div>
                )}
            </div>
            {imageError ? (
                <span className={styles.errorText}>{imageError}</span>
            ) : null}
        </div>
    )
}