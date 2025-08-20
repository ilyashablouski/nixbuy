'use client';

import { useFormik } from 'formik';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import { getCategoryInfo, getMainSearchCategories, getServerToken } from '@/api';
import { editAnnouncement, getAnnouncementInfo } from '@/api/announcement/announcement';
import {
  IAnnouncementInfo,
  ICategory,
  ICustomField,
  IEditAnnouncement,
  IEditAnnouncementForm,
  IFilter,
} from '@/app/create-announcement/types';
import { getPriceWithTax } from '@/app/finances/utils';
import { CREATE_ANNOUNCEMENT_FORM_SCHEMES } from '@/components/Auth/constants/FORM_SCHEMES';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomSelect } from '@/components/CustomSelect';
import { CustomTextarea } from '@/components/CustomTextarea';
import { CustomTitle } from '@/components/CustomTitle';
import { Uploader } from '@/components/DragAndDropUploader/Uploader';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import useAuthStore from '@/hooks/useAuthStore';
import { useAppSelector } from '@/store/hooks/hooks';
import { selectCommissionPercent } from '@/store/slices/platform/platform';

import styles from '@/app/create-announcement/CreateAnnouncement.module.scss';

interface IProps {
  params: Promise<{ id: string }>;
}

export default function EditAnnouncement({ params }: IProps) {
  const router = useRouter();
  const { isAuth, isAuthInitialized, user, setLogout } = useAuthStore();
  const commissionPercent = useAppSelector(selectCommissionPercent);

  const [categories, setCategories] = useState<Pick<ICategory, 'id' | 'title' | 'url'>[]>([]);
  const [filters, setFilters] = useState<IFilter[]>([]);
  const [customFields, setCustomFields] = useState<ICustomField[]>([]);

  const [editAnnouncementData, setEditAnnouncementData] = useState<IEditAnnouncementForm | null>(null);
  const ownerId = useRef<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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
    onSubmit: async (data: IEditAnnouncementForm) => {
      const { id } = await params;
      const categoryItem = categories.find((cat) => cat.title === data.category);
      const filterItem = filters.find((filter) => filter.title === data.filter);

      const formData: IEditAnnouncement = {
        id: Number(id),
        title: data.name,
        description: data.description,
        files: data.images,
        price: data.price,
        filterId: filterItem?.id,
        categoryId: categoryItem?.id,
        customFields: data.customFields,
      };

      submitForm(formData);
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
    if (!isAuthInitialized) {
      return;
    }

    const checkAccessAndLoadData = async () => {
      if (!isAuth) {
        router.push('/');
        toast.error(RESPONSE_MESSAGES.announcementAuthError);
        return;
      }

      try {
        await getInfo();

        if (user && ownerId.current !== null && user.id !== ownerId.current) {
          setLogout();
          toast.error(RESPONSE_MESSAGES.announcementEditNoAccessError);
          return;
        }

        await getCategories();
        setIsLoading(false);
      } catch (e) {
        router.push('/');
        toast.error(RESPONSE_MESSAGES.announcementError);
        console.error(RESPONSE_MESSAGES.announcementError, e);
      }
    };

    checkAccessAndLoadData();
  }, [isAuthInitialized]);

  useEffect(() => {
    if (editAnnouncementData && categories) {
      setForm();
      getSubcategories(editAnnouncementData.category);
    }
  }, [categories, editAnnouncementData]);

  useEffect(() => {
    if (editAnnouncementData && filters) {
      getCustomFields(editAnnouncementData.filter);
    }
  }, [filters, editAnnouncementData]);

  const submitForm = async (formData: IEditAnnouncement) => {
    try {
      const {
        data: { accessToken },
      } = await getServerToken();

      const { data } = await editAnnouncement(formData, accessToken);
      router.push(`/announcement/${data.data.product.id}`);
      toast.success(RESPONSE_MESSAGES.announcementEdited);
    } catch (e) {
      toast.error(RESPONSE_MESSAGES.unknownError);
      console.error(RESPONSE_MESSAGES.unknownError, e);
    }
  };

  const getInfo = async () => {
    try {
      const { id } = await params;
      const data = await getAnnouncementInfo(id);
      const infoData: IAnnouncementInfo = data.data.data;

      ownerId.current = infoData.owner.id;

      const files = await getFiles(infoData.image);

      const editedAnnouncementData = {
        images: files,
        name: infoData.title,
        category: infoData.category?.title || '',
        filter: infoData.filter?.title || '',
        price: String(infoData.sellerAmount),
        description: infoData.description,
        customFields: infoData.customFields,
      };

      setEditAnnouncementData(editedAnnouncementData);
    } catch (e) {
      console.log(e);
      throw e;
    }
  };

  const getFiles = async (images: string) => {
    const links = images.split(',');
    const files = links.map(async (link, ind) => {
      const res = await fetch(link);
      const myBlob = await res.blob();
      return new File([myBlob], `image-${ind}.jpeg`, { type: myBlob.type });
    });

    return Promise.all(files).then((res) => res);
  };

  const setForm = () => {
    if (editAnnouncementData) {
      formik.setFieldValue('images', editAnnouncementData.images);
      formik.setValues(editAnnouncementData);
    }
  };

  const getCategories = async () => {
    const { data } = await getMainSearchCategories(null);
    const categories = data.data.map(({ id, title, url }) => ({ id, title, url }));
    setCategories(categories);
  };

  const getSubcategories = async (value: string | number | null, item?: ICategory) => {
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
                value={formik.values.customFields[index]?.value || ''}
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
              value={formik.values.customFields[index]?.value || ''}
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

  if (isLoading) {
    return null;
  }

  return (
    <main>
      <div className={styles.content}>
        <CustomTitle as="h1" className={styles.pageTitle}>
          Редактирование объявления
        </CustomTitle>
        <form className={styles.form} onSubmit={formik.handleSubmit}>
          <div>
            <CustomTitle as="h4" className={styles.uploaderTitle}>
              Фотография товара
            </CustomTitle>
            <Uploader onChangeValue={onSetImages} loadedImages={editAnnouncementData?.images} />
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
              Редактировать
            </CustomButton>
          </div>
        </form>
      </div>
    </main>
  );
}
