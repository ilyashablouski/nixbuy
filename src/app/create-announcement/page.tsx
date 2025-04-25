"use client";

import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import styles from "./CreateAnnouncement.module.scss";
import { IAnnouncement, ICategory, IFilter } from "./types";
import { getCategoryInfo, getMainSearchCategories } from "@/api/inde";
import { CREATE_ANNOUNCEMENT_FORM_SCHEMES } from "@/components/Auth/constants/FORM_SCHEMES";
import { CustomButton } from "@/components/CustomButton";
import { CustomInput } from "@/components/CustomInput";
import { CustomParagraph } from "@/components/CustomParagraph";
import { CustomSelect } from "@/components/CustomSelect";
import { CustomTextarea } from "@/components/CustomTextarea";
import { CustomTitle } from "@/components/CustomTitle";
import { Uploader } from "@/components/DragAndDropUploader/Uploader";
import { useAppDispatch, useAppSelector } from "@/store/hooks/hooks";
import { selectAnnouncementData, setAnnouncementData } from "@/store/slices/announcement/announcementSlice";

export default function CreateAnnouncement() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const [categories, setCategories] = useState<ICategory[]>([]);
    const [filters, setFilters] = useState<IFilter[]>([]);

    const announcementData = useAppSelector(selectAnnouncementData);

    const formik = useFormik({
        initialValues: {
            images: [],
            name: "",
            category: "",
            subcategory1: "",
            price: "",
            description: ""
        },
        validationSchema: CREATE_ANNOUNCEMENT_FORM_SCHEMES,
        onSubmit: async (data: IAnnouncement) => {
            dispatch(setAnnouncementData(data))
            router.push('/create-announcement/plan')
        },
    });

    useEffect(() => {
      if (announcementData) {
        formik.setFieldValue('images', announcementData.images);
        formik.setValues({
          images: announcementData.images,
          name: announcementData.name,
          category: announcementData.category,
          subcategory1: announcementData.subcategory1,
          price: announcementData.price,
          description: announcementData.description
        });
      }
    }, []);

    const onSetImages = (images: File[], isChanging: boolean) => {
        if (isChanging) {
            const oldImages = formik.values.images;
            const newImages = [...oldImages, ...images];
            formik.setFieldValue('images', newImages);
        } else {
            formik.setFieldValue('images', images);
        }
    }

    useEffect(() => {
        getCategories();
    }, [])

    const getCategories = async () => {
        const { data } = await getMainSearchCategories();
        const categories = data.data.map(({ id, title, url }) => ({ id, title, url }));
        setCategories(categories)
    }

    const getSubcategories = async (value: string | number | null) => {
        setFilters([]);

        const category = categories.find(({ title }) => title === value);
        if (category) {
            const { data } = await getCategoryInfo(category.url);
            setFilters(data.data.filters);
        }
    }

    return (
        <main>
            <div className={styles.content}>
                <CustomTitle as="h1" className={styles.pageTitle}>
                    Подача объявления
                </CustomTitle>
                <form className={styles.form} onSubmit={formik.handleSubmit}>
                    <div>
                        <CustomTitle as="h4" className={styles.uploaderTitle}>
                            Фотография товара
                        </CustomTitle>
                        <Uploader onChangeValue={onSetImages} loadedImages={announcementData?.images} />
                        {!!formik.errors.images && <div className={styles.imagesError}>{formik.errors.images}</div>}
                    </div>
                    <div className={styles.formField}>
                        <CustomParagraph as="b2" className={styles.fieldTitle}>
                            Название товара*
                        </CustomParagraph>
                        <CustomInput
                            id="name"
                            name="name"
                            placeholder="Введите название товара"
                            value={formik.values.name}
                            errorText={formik.errors.name}
                            isError={!!formik.errors.name}
                            onChange={formik.handleChange}
                            className={styles.fieldInput}
                        />
                    </div>
                    <div className={styles.formField}>
                        <CustomParagraph as="b2" className={styles.fieldTitle}>
                            Категория*
                        </CustomParagraph>
                        <CustomSelect
                            options={categories}
                            label="title"
                            id="category"
                            name="category"
                            placeholder="Выберите категорию"
                            value={formik.values.category}
                            errorText={formik.errors.category}
                            isError={!!formik.errors.category}
                            handleChange={(res) => {
                                formik.setFieldValue('category', res);
                                getSubcategories(res);
                            }}
                        />
                    </div>
                    {!!filters.length && <div className={styles.formField}>
                        <CustomParagraph as="b2" className={styles.fieldTitle}>
                            Подкатегория 1*
                        </CustomParagraph>
                        <CustomSelect
                            options={filters}
                            label="title"
                            id="subcategory1"
                            name="subcategory1"
                            placeholder="Выберите подкатегорию 1"
                            value={formik.values.subcategory1}
                            errorText={formik.errors.subcategory1}
                            isError={!!formik.errors.subcategory1}
                            handleChange={(res) => {
                                formik.setFieldValue('subcategory1', res);
                            }}
                        />
                    </div>}
                    <div className={styles.formField}>
                        <CustomParagraph as="b2" className={styles.fieldTitle}>
                            Цена*
                        </CustomParagraph>
                        <CustomInput
                            id="price"
                            name="price"
                            placeholder="Цена"
                            theme="valueMoney"
                            nameMoney="₽"
                            type="number"
                            min={1}
                            value={formik.values.price}
                            errorText={formik.errors.price}
                            isError={!!formik.errors.price}
                            onChange={(res) => {
                              formik.setFieldValue('price', res.target.value);
                            }}
                            className={styles.fieldInput}
                        />
                    </div>
                    <div className={styles.formField}>
                        <CustomParagraph as="b2" className={styles.fieldTitle}>
                            Описание*
                        </CustomParagraph>
                        <CustomTextarea
                            id="description"
                            name="description"
                            placeholder="Опишите подробности и детали товара"
                            value={formik.values.description}
                            errorText={formik.errors.description}
                            isError={!!formik.errors.description}
                            onChange={formik.handleChange}
                            className={styles.fieldTextarea}
                        />
                    </div>
                    <div className={styles.formButtons}>
                        <CustomButton
                            type="reset"
                            theme="outline2"
                            className={styles.submitBtn}
                            onClick={() => router.back()}
                        >
                            Отмена
                        </CustomButton>
                        <CustomButton
                            type="submit"
                            theme="tertiary"
                            isDisabled={!formik.isValid || !formik.dirty}
                            className={styles.submitBtn}
                        >
                            Продолжить
                        </CustomButton>
                    </div>
                </form>
            </div>
        </main>
    )
}