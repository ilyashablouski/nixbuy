'use client';

import { useFormik } from 'formik';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import styles from './CreateAnnouncement.module.scss';
import { IAnnouncementForm, ICategoryItem, ICreateAnnouncement, ICustomField, IFilter } from './types';
import { getCategoryInfo, getMainSearchCategories } from '@/api';
import { getPriceWithTax } from '@/app/finances/utils';
import { CREATE_ANNOUNCEMENT_FORM_SCHEMES } from '@/components/Auth/constants/FORM_SCHEMES';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomSelect } from '@/components/CustomSelect';
import { CustomTextarea } from '@/components/CustomTextarea';
import { CustomTitle } from '@/components/CustomTitle';
import { Uploader } from '@/components/DragAndDropUploader/Uploader';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectAnnouncementData, setAnnouncementData } from '@/store/slices/announcement/announcementSlice';
import { selectCommissionPercent } from '@/store/slices/platform/platform';

export default function CreateAnnouncement() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [categories, setCategories] = useState<ICategoryItem[]>([]);
  const [filters, setFilters] = useState<IFilter[]>([]);
  const [customFields, setCustomFields] = useState<ICustomField[]>([]);

  const announcementData = useAppSelector(selectAnnouncementData);
  const commissionPercent = useAppSelector(selectCommissionPercent);

  const formik = useFormik({
    initialValues: {
      images: [],
      name: '',
      category: '',
      filter: '',
      price: '',
      customFields: [],
      description: '',
    },
    validationSchema: CREATE_ANNOUNCEMENT_FORM_SCHEMES,
    onSubmit: async (data: IAnnouncementForm) => {
      const categoryItem = categories.find((cat) => cat.title === data.category);
      const filterItem = filters.find((filter) => filter.title === data.filter);

      const formData: ICreateAnnouncement = {
        title: data.name,
        description: data.description,
        price: data.price,
        filterItem,
        categoryItem,
        customFields: data.customFields,
        files: data.images,
      };

      dispatch(setAnnouncementData(formData));
      router.push('/create-announcement/plan');
    },
  });

  const isPriceTyped = Boolean(formik.values.price);

  const onSetImages = (images: File[], isChanging: boolean) => {
    if (isChanging) {
      const oldImages = formik.values.images;
      const newImages = [...oldImages, ...images];
      formik.setFieldValue('images', newImages);
    } else {
      formik.setFieldValue('images', images);
    }
  };

  useEffect(() => {
    getCategories();
    setForm();
  }, []);

  const setForm = () => {
    if (announcementData) {
      formik.setFieldValue('images', announcementData.files);
      formik.setValues({
        images: announcementData.files,
        name: announcementData.title,
        category: announcementData.categoryItem?.title || '',
        filter: announcementData.filterItem?.title || '',
        customFields: announcementData.customFields,
        price: announcementData.price,
        description: announcementData.description,
      });
      getSubcategories(null, announcementData.categoryItem);
      getCustomFields(null, announcementData.filterItem);
    }
  };

  const getCategories = async () => {
    const { data } = await getMainSearchCategories(null);
    const categories = data.data.map(({ id, title, url }) => ({ id, title, url }));
    setCategories(categories);
  };

  const getSubcategories = async (value: string | number | null, item?: ICategoryItem) => {
    setFilters([]);
    setCustomFields([]);
    let category = null;

    if (value && categories.length) {
      category = categories.find(({ title }) => title === value);
    } else {
      category = item;
    }

    if (category) {
      const { data } = await getCategoryInfo(category.url);
      setFilters(data.data.filters);
    }
  };

  const getCustomFields = (filter: string | null, item?: IFilter) => {
    setCustomFields([]);
    let selectedFilter = null;

    if (filter && filters.length) {
      selectedFilter = filters.find((fil) => fil.title === filter);
    } else {
      selectedFilter = item;
    }

    if (selectedFilter && selectedFilter.customFields) {
      const formattedCustomFields = selectedFilter.customFields.filter((field) => field.id !== 'price');
      setCustomFields(formattedCustomFields);
    }
  };

  const renderCustomFields = () => {
    if (customFields.length) {
      return customFields.map((field, index) => {
        if (field.options?.length) {
          return (
            <div key={field.id} className={styles.formField}>
              <CustomParagraph as="b2" className={styles.fieldTitle}>
                {field.label}
              </CustomParagraph>
              <CustomSelect
                options={field.options}
                label="label"
                id={customFields[index].label}
                name={customFields[index].label}
                placeholder={field.instructions}
                value={formik.values.customFields[index]?.value}
                handleChange={(res) => {
                  const option = field.options?.find((opt) => opt.label === res);
                  const item = {
                    value: res,
                    optionId: option?.id,
                    customFieldId: field.id,
                  };
                  formik.setFieldValue(`customFields[${index}]`, item);
                }}
              />
            </div>
          );
        }

        return (
          <div key={field.id} className={styles.formField}>
            <CustomParagraph as="b2" className={styles.fieldTitle}>
              {field.label}
            </CustomParagraph>
            <CustomInput
              id={customFields[index].label}
              name={customFields[index].label}
              placeholder=""
              value={formik.values.customFields[index]?.value}
              onChange={(e) => {
                const item = {
                  value: e.target.value,
                  optionId: 0,
                  customFieldId: field.id,
                };
                formik.setFieldValue(`customFields[${index}]`, item);
              }}
              className={styles.fieldInput}
            />
          </div>
        );
      });
    }
  };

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
            <Uploader
              errorText={formik.errors.images}
              isError={!!formik.errors.images}
              onChangeValue={onSetImages}
              loadedImages={announcementData?.files}
            />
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
                if (formik.values.filter.length) {
                  formik.setFieldValue('filter', '');
                }
                getSubcategories(res);
              }}
            />
          </div>
          {!!filters.length && (
            <div className={styles.formField}>
              <CustomParagraph as="b2" className={styles.fieldTitle}>
                Выберите подкатегорию
              </CustomParagraph>
              <CustomSelect
                options={filters}
                label="title"
                id="filter"
                name="filter"
                placeholder="Выберите подкатегорию"
                value={formik.values.filter}
                errorText={formik.errors.filter}
                isError={!!formik.errors.filter}
                handleChange={(res) => {
                  formik.setFieldValue('filter', res);
                  formik.setFieldValue('customFields', []);
                  getCustomFields(res as string);
                }}
              />
            </div>
          )}
          {renderCustomFields()}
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
            {isPriceTyped && (
              <CustomParagraph as="b3" className={styles.fieldSubtitle}>
                Цена для покупателей{' '}
                <span>{getPriceWithTax(formik.values.price, commissionPercent)}&nbsp;₽</span>
              </CustomParagraph>
            )}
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
  );
}
