'use client';

import { AxiosError } from 'axios';
import Link from 'next/link';
import { FC, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { CustomButton } from '../CustomButton';
import styles from './inviteFriendForm.module.scss';
import { domainURL, getReferralStatsReq, getServerToken } from '@/api';
import CircularSpinner from '@/components/CircularSpinner';
import { RESPONSE_MESSAGES } from '@/constants/RESPONSE_MESSAGES';
import { ErrorResponse } from '@/types/auth/auth';
import { IReferralStatsResp } from '@/types/user/user';

import CloseIcon from '@/assets/icons/CloseIcon.svg';
import CopyBaloonIcon from '@/assets/icons/CopyBaloonIcon.svg';
import LogoIcon from '@/assets/icons/LogoIcon.svg';
import CopyIcon from '@/assets/icons/СopyIcon.svg';

type InviteFriendFormProps = {
  onClose: (isClose: boolean) => void;
};

export const InviteFriendForm: FC<InviteFriendFormProps> = ({ onClose }) => {
  const [referralStats, setReferralStats] = useState<IReferralStatsResp['data'] | null>(null);
  const [isBaloonVisible, setIsBaloonVisible] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const referralLink = `${domainURL}register?ref=${referralStats?.code}`;

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const {
          data: { accessToken },
        } = await getServerToken();

        const { data: responseData } = await getReferralStatsReq(accessToken);

        setReferralStats(responseData.data);
      } catch (error: unknown) {
        const axiosError = error as AxiosError<ErrorResponse>;
        toast.error(axiosError?.response?.data.message || RESPONSE_MESSAGES.unknownError);
        console.error(RESPONSE_MESSAGES.unknownError, error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const handleCopyClick = () => {
    navigator.clipboard.writeText(referralLink);
    setIsBaloonVisible(true);
    setTimeout(() => {
      setIsBaloonVisible(false);
    }, 2000);
  };

  return (
    <form className={styles.form}>
      <Link href="/" className={styles.logoLink}>
        <LogoIcon className={styles.logo} />
      </Link>
      <CustomButton theme={'imageOutline'} onClick={() => onClose(false)} className={styles.close_icon}>
        <CloseIcon />
      </CustomButton>

      {isLoading ? (
        <div style={{ textAlign: 'center' }}>
          <CircularSpinner width={100} height={100} />
        </div>
      ) : (
        <>
          <h3 className={styles.title}>Приглашай друзей и зарабатывай</h3>
          <div className={styles.inf}>
            <p>Получай 10% от покупок нового пользователя и 10% от его последующих покупок.</p>
            <p>
              Начисления происходят моментально, а ты решаешь, выводить ли их или использовать для новых
              покупок. Зарабатывай на приглашении друзей — это просто!
            </p>
          </div>
          <div className={styles.link}>
            <p className={styles.link__label}>Ссылка на приглашение</p>
            <div className={styles.link__box}>
              <div className={styles.link__wrapper}>
                <p>{referralLink}</p>
              </div>

              <div className={styles.copylinkIcon}>
                <CopyBaloonIcon
                  className={`${styles.copyBaloonIcon} ${isBaloonVisible ? styles.visible : ''}`}
                />
                <CopyIcon onClick={handleCopyClick} />
              </div>
            </div>
          </div>
          <div className={styles.statistic}>
            <p className={styles.statistic__title}>Статистика</p>

            <div className={styles.statistic__wrapper}>
              <div className={styles.statistic__box}>
                <p className={styles.count}>{referralStats?.registrations}</p>
                <p className={styles.text}>Регистрации</p>
              </div>
              <div className={styles.statistic__box}>
                <p className={styles.count}>{referralStats?.purchases}</p>
                <p className={styles.text}>Купленные товары</p>
              </div>
            </div>
          </div>
          <div className={styles.buttons}>
            <CustomButton theme={'tertiary'}>
              Доход: <span>{referralStats?.earnings}&nbsp;₽</span>
            </CustomButton>
            {/* <CustomButton theme={'tertiary'}>Перевести на баланс</CustomButton> */}
          </div>
        </>
      )}
    </form>
  );
};
