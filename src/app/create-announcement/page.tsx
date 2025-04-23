"use client";

import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import styles from "./CreateAnnouncement.module.scss";
import { IAnnouncementForm, ICategory, ICreateAnnouncement, IFilter } from "./types";
import { getCategoryInfo, getMainSearchCategories } from "@/api/inde";
import { CREATE_ANNOUNCEMENT_FORM_SCHEMES } from "@/components/Auth/constants/FORM_SCHEMES";
import { CustomButton } from "@/components/CustomButton";
import { CustomInput } from "@/components/CustomInput";
import { CustomParagraph } from "@/components/CustomParagraph";
import { CustomSelect } from "@/components/CustomSelect";
import { CustomTextarea } from "@/components/CustomTextarea";
import { CustomTitle } from "@/components/CustomTitle";
import { Uploader } from "@/components/DragAndDropUploader/Uploader";
import { useAppDispatch } from "@/store/hooks/hooks";
import { setAnnouncementData } from "@/store/slices/announcement/announcementSlice";

export default function CreateAnnouncement() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const [categories, setCategories] = useState<ICategory[]>([]);
    const [filters, setFilters] = useState<IFilter[]>([]);

    const formik = useFormik({
        initialValues: {
            images: [],
            name: "",
            category: "",
            filter: "",
            price: "",
            priceForUsers: "",
            description: ""
        },
        validationSchema: CREATE_ANNOUNCEMENT_FORM_SCHEMES,
        onSubmit: async (data: IAnnouncementForm) => {
          const catItem = categories.find((cat) => cat.title === data.category);
          const filterItem = filters.find((filter) => filter.title === data.filter);

          const customFields = [{ value: 0, optionId: 0, customFieldId: 0 }];
          const filterId = String(filterItem?.id || 0);
          const categoryId = String(catItem?.id || 0);

          const formData: ICreateAnnouncement = {
            title: data.name,
            description: data.description,
            price: data.priceForUsers,
            filterId,
            categoryId,
            customFields,
            files: data.images
          }

          dispatch(setAnnouncementData(formData))
          router.push('/create-announcement/plan')
        },
    });

    const getPriceForUsers = (value: string) => {
        const percent = +value * 0.18;
        const sum = +value + percent;
        return String(Math.round(sum));
    }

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
                        <Uploader onChangeValue={onSetImages} />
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
                            id="filter"
                            name="filter"
                            placeholder="Выберите подкатегорию 1"
                            value={formik.values.filter}
                            errorText={formik.errors.filter}
                            isError={!!formik.errors.filter}
                            handleChange={(res) => {
                                formik.setFieldValue('filter', res);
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
                            nameMoney="RUB"
                            type="number"
                            min={0}
                            value={formik.values.price}
                            errorText={formik.errors.price}
                            isError={!!formik.errors.price}
                            onChange={(event) => {
                                const price = event.target.value;
                                formik.setFieldValue('price', price);
                                const priceForUsers = getPriceForUsers(price);
                                formik.setFieldValue('priceForUsers', priceForUsers);
                            }}
                            className={styles.fieldInput}
                        />
                    </div>
                    <div className={styles.formField}>
                        <CustomParagraph as="b2" className={styles.fieldTitle}>
                            Итоговая цена для покупателей
                        </CustomParagraph>
                        <CustomInput
                            id="priceForUsers"
                            name="priceForUsers"
                            placeholder="Цена"
                            theme="valueMoney"
                            nameMoney="RUB"
                            value={formik.values.priceForUsers}
                            isDisabled
                            onChange={formik.handleChange}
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