'use client';

import classNames from 'classnames';
import { useFormik } from 'formik';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import styles from './CreateAnnouncement.module.scss';
import { IAnnouncementForm, ICategoryItem, ICreateAnnouncement, IFilter, ISubcategoryFilter } from './types';
import { getCategoryInfo, getMainSearchCategories, getServerToken, getSubcategoryFilters } from '@/api';
import { createAnnouncement } from '@/api/announcement/announcement';
import { addInventoryItems, addEmptyInventoryItems } from '@/api/products/inventory';
import { getPriceWithTax } from '@/app/finances/utils';
import { CREATE_ANNOUNCEMENT_FORM_SCHEMES } from '@/components/Auth/constants/FORM_SCHEMES';
import { CustomButton } from '@/components/CustomButton';
import { CustomCheckbox } from '@/components/CustomCheckbox/CustomCheckbox';
import { CustomInput } from '@/components/CustomInput';
import { CustomParagraph } from '@/components/CustomParagraph';
import { CustomSelect } from '@/components/CustomSelect';
import { CustomTextarea } from '@/components/CustomTextarea';
import { CustomTitle } from '@/components/CustomTitle';
import { Uploader } from '@/components/DragAndDropUploader/Uploader';
import { FilterChip } from '@/components/FilterChip';
import { useAppDispatch, useAppSelector } from '@/store/hooks/hooks';
import { selectAnnouncementData, setAnnouncementData } from '@/store/slices/announcement/announcementSlice';
import { selectCommissionPercent } from '@/store/slices/platform/platform';

export default function CreateAnnouncement() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [categories, setCategories] = useState<ICategoryItem[]>([]);
  const [currentCategory, setCurrentCategory] = useState<ICategoryItem | null>(null);

  const [subcategoryButtons, setSubcategoryButtons] = useState<ISubcategoryFilter | null>(null);
  const [chosenSubcategoryBtn, setChosenSubcategoryBtn] = useState<string | null>(null);

  const [subcategoryRanges, setSubcategoryRanges] = useState<ISubcategoryFilter[]>([]);

  const [filters, setFilters] = useState<IFilter[]>([]);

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
      filterValues: {
        button: {},
        ranges: []
      },
      description: '',
      postPurchaseMessage: '',
      autoDelivery: false,
      inventory: [],
      stockQuantity: 0,
    },
    validationSchema: CREATE_ANNOUNCEMENT_FORM_SCHEMES,
    onSubmit: async (data: IAnnouncementForm) => {
      const categoryItem = categories.find((cat) => cat.title === data.category);
      const filterItem = filters.find((filter) => filter.title === data.filter);

      const filterValues = {
        button: { ...data.filterValues.button },
        ranges: data.filterValues?.ranges?.filter((range) => !!range?.numberValue?.length)
      }

      const formData: ICreateAnnouncement = {
        title: data.name,
        description: data.description,
        price: data.price,
        filterItem,
        categoryItem,
        customFields: data.customFields,
        filterValues,
        files: data.images,
        postPurchaseMessage: data.postPurchaseMessage,
        autoDelivery: data.autoDelivery,
        inventory: data.inventory,
        stockQuantity: data.stockQuantity,
      };

      try {
        const {
          data: { accessToken },
        } = await getServerToken();

        const response = await createAnnouncement(formData, true, accessToken);
        const productId = response.data.data.product.id;

        if (formData.autoDelivery && formData.inventory && formData.inventory.length > 0) {
          const validInventoryItems = formData.inventory.filter(item => item.trim() !== '');
          if (validInventoryItems.length > 0) {
            await addInventoryItems(productId, validInventoryItems, accessToken);
          }
        } else if (!formData.autoDelivery && formData.stockQuantity && formData.stockQuantity > 0) {
          await addEmptyInventoryItems(productId, formData.stockQuantity, accessToken);
        }

        router.push(`/announcement/${productId}`);
      } catch (error) {
        console.error('Error creating announcement or inventory:', error);
        dispatch(setAnnouncementData(formData));
        router.push('/create-announcement/plan');
      }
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
      if (announcementData.filterValues?.button?.stringValue) {
        setChosenSubcategoryBtn(announcementData.filterValues?.button?.stringValue)
      }
      formik.setFieldValue('images', announcementData.files);
      formik.setValues({
        images: announcementData.files,
        name: announcementData.title,
        category: announcementData.categoryItem?.title || '',
        filter: announcementData.filterItem?.title || '',
        customFields: announcementData.customFields,
        filterValues: announcementData.filterValues,
        price: announcementData.price,
        description: announcementData.description,
        postPurchaseMessage: announcementData.postPurchaseMessage || '',
        autoDelivery: announcementData.autoDelivery || false,
        inventory: announcementData.inventory || [],
        stockQuantity: announcementData.stockQuantity || 0,
      });
      getSubcategories(null, announcementData.categoryItem);
      getSubFilters(null, announcementData.filterItem);
    }
  };

  const getCategories = async () => {
    const { data } = await getMainSearchCategories(null);
    const categories = data.data.map(({ id, title, url }) => ({ id, title, url }));
    setCategories(categories);
  };

  const getSubcategories = async (value: string | number | null, item?: ICategoryItem) => {
    setFilters([]);
    setSubcategoryButtons(null);
    setSubcategoryRanges([]);

    let category = null;

    if (value && categories.length) {
      category = categories.find(({ title }) => title === value);
    } else {
      category = item;
    }

    if (category) {
      setCurrentCategory(category);
      const { data } = await getCategoryInfo(category.url);
      setFilters(data.data.filters);
    }
  };

  const getSubFilters = async (filter: string | null, item?: IFilter) => {
    setSubcategoryButtons(null);
    setSubcategoryRanges([]);

    let selectedFilter = null;

    if (filter && filters.length) {
      selectedFilter = filters.find((fil) => fil.title === filter);
    } else {
      selectedFilter = item;
    }

    const category = currentCategory || announcementData?.categoryItem;

    if (category && selectedFilter) {
      try {
        const {
          data: { accessToken },
        } = await getServerToken();

        const { data } = await getSubcategoryFilters(category?.id, selectedFilter.id, accessToken);

        const buttons = data.find((item) => item.type === "button");
        const ranges = data.filter((item) => item.type === "range");
        if (buttons) {
          setSubcategoryButtons(buttons);
        }

        if (ranges.length) {
          setSubcategoryRanges(ranges);
        }
      } catch (e) {
        console.error(e);
      }
    }
  }

  const chooseSubcategoryBtn = (buttonValue: string) => {
    if (chosenSubcategoryBtn === buttonValue) {
      setChosenSubcategoryBtn(null);
    } else {
      setChosenSubcategoryBtn(buttonValue);
    }
  }

  useEffect(() => {
    if (chosenSubcategoryBtn) {
      const item = {
        label: subcategoryButtons?.name,
        categoryFilterId: subcategoryButtons?.id,
        stringValue: chosenSubcategoryBtn
      }
      formik.setFieldValue(`filterValues["button"]`, item);
    } else {
      formik.setFieldValue(`filterValues["button"]`, {});
    }
  }, [chosenSubcategoryBtn])

  const renderSubFilters = () => {

    return (
      <>
        {subcategoryButtons && (
          <div className={styles.formField}>
            <CustomParagraph as="b2" className={styles.fieldTitle}>
              {subcategoryButtons.name}
            </CustomParagraph>
            <div className={styles.chipsContainer}>
              {subcategoryButtons?.options?.map((button) => (
                <FilterChip
                  key={button}
                  title={button}
                  onClickFilter={() => {
                    chooseSubcategoryBtn(button);
                  }}
                  isActive={chosenSubcategoryBtn === button}
                />
              ))}
            </div>
          </div>
        )}
        {!!subcategoryRanges.length && (
          <div className={styles.rangesContainer}>
            {subcategoryRanges.map((range, index) => (
              <div key={range.id} className={classNames(styles.formFieldShort, styles.formField)}>
                <CustomParagraph as="b2" className={styles.fieldTitle}>
                  {range.name}
                </CustomParagraph>
                <CustomInput
                  id={subcategoryRanges[index].name}
                  name={subcategoryRanges[index].name}
                  placeholder={`От ${range.minValue || 0} до ${range.maxValue || 0}`}
                  theme="valueMoney"
                  type="number"
                  min={range.minValue!}
                  max={`${range.maxValue!}`}
                  value={formik?.values?.filterValues?.ranges![index]?.numberValue || ''}
                  onChange={(e) => {
                    const item = {
                      label: range.name,
                      categoryFilterId: range.id,
                      numberValue: e.target.value,
                      minValue: e.target.value,
                      maxValue: e.target.value
                    }
                    formik.setFieldValue(`filterValues["ranges"][${index}]`, item);
                  }}
                  className={styles.fieldInput}
                  autoComplete="off"
                />
              </div>
            ))}
          </div>
        )}
      </>
    )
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
              autoComplete="off"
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
                  getSubFilters(res as string);
                }}
              />
            </div>
          )}
          {renderSubFilters()}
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
              autoComplete="off"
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
          <div className={styles.formField}>
            <CustomParagraph as="b2" className={styles.fieldTitle}>
              Сообщение покупателю после оплаты товара
            </CustomParagraph>
            <CustomTextarea
              id="postPurchaseMessage"
              name="postPurchaseMessage"
              placeholder="Введите сообщение для покупателя"
              value={formik.values.postPurchaseMessage}
              onChange={formik.handleChange}
              className={styles.fieldTextarea}
            />
            <CustomParagraph as="b3" className={styles.fieldSubtitle}>
              Это сообщение будет автоматически отправлено покупателю после оплаты. Заполнять не обязательно
            </CustomParagraph>
          </div>
          <div className={styles.formField}>
            <CustomCheckbox
              id="autoDelivery"
              name="autoDelivery"
              checked={formik.values.autoDelivery}
              onChange={formik.handleChange}
            >
              Автоматическая выдача
            </CustomCheckbox>
          </div>
          {formik.values.autoDelivery ? (
            <div className={styles.formField}>
              <CustomParagraph as="b2" className={styles.fieldTitle}>
                Список товаров для выдачи
              </CustomParagraph>
              <CustomParagraph as="b3" className={styles.fieldSubtitle}>
                Каждая выдача — отдельный товар. После продажи удаляется, наличие уменьшается.
              </CustomParagraph>
              <div className={styles.inventoryList}>
                {formik.values.inventory.map((item, index) => (
                  <div key={index} className={styles.inventoryItem}>
                    <div className={styles.inventoryInputWrapper}>
                      <CustomInput
                        placeholder="Введите данные для выдачи"
                        value={item}
                        onChange={(e) => {
                          const newInventory = [...formik.values.inventory];
                          newInventory[index] = e.target.value;
                          formik.setFieldValue('inventory', newInventory);
                        }}
                        className={styles.inventoryInput}
                        autoComplete="off"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newInventory = formik.values.inventory.filter((_, i) => i !== index);
                          formik.setFieldValue('inventory', newInventory);
                        }}
                        className={styles.removeBtn}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <CustomButton
                type="button"
                theme="outline2"
                onClick={() => {
                  const newInventory = [...formik.values.inventory, ''];
                  formik.setFieldValue('inventory', newInventory);
                }}
                className={styles.addInventoryBtn}
              >
                + Добавить товар
              </CustomButton>
            </div>
          ) : (
            <div className={styles.formField}>
              <CustomParagraph as="b2" className={styles.fieldTitle}>
                Наличие товара
              </CustomParagraph>
              <CustomInput
                id="stockQuantity"
                name="stockQuantity"
                placeholder="Количество"
                theme="valueMoney"
                nameMoney="шт."
                type="number"
                min={0}
                max="50"
                value={formik.values.stockQuantity === 0 ? '' : String(formik.values.stockQuantity)}
                onChange={(e) => {
                  const value = e.target.value;
                  formik.setFieldValue('stockQuantity', value === '' ? 0 : Number(value));
                }}
                className={styles.fieldInput}
                autoComplete="off"
              />
            </div>
          )}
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
