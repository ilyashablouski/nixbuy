"use client";

import { useFormik } from "formik";
import { useRouter } from "next/navigation";

import styles from "./CreateAnnouncement.module.scss";
import { CREATE_ANNOUNCEMENT_FORM_SCHEMES } from "@/components/Auth/constants/FORM_SCHEMES";
import { CustomButton } from "@/components/CustomButton";
import { CustomInput } from "@/components/CustomInput";
import { CustomParagraph } from "@/components/CustomParagraph";
import { CustomTextarea } from "@/components/CustomTextarea";
import { CustomTitle } from "@/components/CustomTitle";
import { Uploader } from "@/components/DragAndDropUploader/Uploader";

export default function CreateAnnouncement() {

    const router = useRouter();

    const formik = useFormik({
        initialValues: {
            images: [],
            name: "",
            category: "",
            subcategory1: "",
            subcategory2: "",
            price: "",
            priceForUsers: "",
            description: ""
        },
        validationSchema: CREATE_ANNOUNCEMENT_FORM_SCHEMES,
        onSubmit: async (data) => {
            console.log(data);
            router.push('/create-announcement/plan')
        },
    });

    // TODO: select для категории
    // TODO: динамические поля
    // TODO: расчёт цены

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
                        <Uploader onChangeValue={(images) => {
                            // const oldImages = formik.values.images;
                            // console.log("old", oldImages, "new", images)
                            // const newImages = [...oldImages, ...images];
                            // formik.setFieldValue('images', newImages);
                            formik.setFieldValue('images', images);
                        }} />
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
                        <CustomInput
                            id="category"
                            name="category"
                            placeholder="Выберите категорию"
                            value={formik.values.category}
                            errorText={formik.errors.category}
                            isError={!!formik.errors.category}
                            onChange={formik.handleChange}
                            className={styles.fieldInput}
                        />
                    </div>
                    <div className={styles.formField}>
                        <CustomParagraph as="b2" className={styles.fieldTitle}>
                            Подкатегория 1*
                        </CustomParagraph>
                        <CustomInput
                            id="subcategory1"
                            name="subcategory1"
                            placeholder="Выберите подкатегорию 1"
                            value={formik.values.subcategory1}
                            errorText={formik.errors.subcategory1}
                            isError={!!formik.errors.subcategory1}
                            onChange={formik.handleChange}
                            className={styles.fieldInput}
                        />
                    </div>
                    <div className={styles.formField}>
                        <CustomParagraph as="b2" className={styles.fieldTitle}>
                            Подкатегория 2*
                        </CustomParagraph>
                        <CustomInput
                            id="subcategory2"
                            name="subcategory2"
                            placeholder="Выберите подкатегорию 2"
                            value={formik.values.subcategory2}
                            errorText={formik.errors.subcategory2}
                            isError={!!formik.errors.subcategory2}
                            onChange={formik.handleChange}
                            className={styles.fieldInput}
                        />
                    </div>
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
                            value={formik.values.price}
                            errorText={formik.errors.price}
                            isError={!!formik.errors.price}
                            onChange={formik.handleChange}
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
                            errorText={formik.errors.priceForUsers}
                            isError={!!formik.errors.priceForUsers}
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
                            isDisabled={!formik.isValid || !formik.dirty}
                            className={styles.submitBtn}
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