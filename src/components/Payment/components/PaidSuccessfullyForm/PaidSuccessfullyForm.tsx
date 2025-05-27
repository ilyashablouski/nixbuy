import { useRouter } from 'next/navigation';

import styles from './PaidSuccessfullyForm.module.scss';
import { CustomButton } from '@/components/CustomButton';
import { CustomTitle } from '@/components/CustomTitle';
import ProductCardHoriz from '@/components/ProductCardHoriz';

import img from '@/app/products/component/testPhoto.png';

import commonStyles from '@/components/Payment/payments-modals.module.scss';

//Todo: remove & replace when ready a real data
const testSellingProductItem = {
  title: '☑️170 ГЕМОВ BRAWL STARS на твой аккаунт☑️',
  imgUrl: img,
  owner: 'ShadowFox',
  price: 1000,
  rating: '4.8',
  evaluationCount: 32,
};

const PaidSuccessfullyForm = () => {
  const router = useRouter();

  const handleClick = () => {
    router.push('/chat');
  };

  return (
    <form className={commonStyles.root}>
      <div className={commonStyles.wrapper}>
        <div className={commonStyles.wrapperContent}>
          <CustomTitle as="h4" className={commonStyles.title}>
            Оплата успешна 🎉
          </CustomTitle>

          <p className={styles.description}>
            <span className={styles.descriptionTitle}>
              🔒&nbsp;Вы приобрели “{testSellingProductItem.title}”
            </span>
            <span>У продавца есть 24 часа (до 13 мая 20:15), чтобы отправить вам данные.</span>
            <span>Ваша покупка под защитой Nixbuy.</span>
          </p>

          <ProductCardHoriz {...testSellingProductItem} />
        </div>
      </div>

      <div className={commonStyles.footer}>
        <CustomButton type="button" theme="outline2" className={styles.linkButton} onClick={handleClick}>
          Чат с продавцом
        </CustomButton>
      </div>
    </form>
  );
};

export default PaidSuccessfullyForm;
