import { IUserMenuData } from './types';

import AccountIcon from '@/assets/icons/userMenu/Account.svg';
import BagIcon from '@/assets/icons/userMenu/Bag.svg';
import CardIcon from '@/assets/icons/userMenu/Card.svg';

export const userMenuData: IUserMenuData[] = [
  { id: 'Профиль', text: 'Профиль', icon: AccountIcon, link: '/account' },
  { id: 'Мои товары', text: 'Мои товары', icon: BagIcon, link: '/products' },
  { id: 'Финансы', text: 'Финансы', icon: CardIcon, link: '/finances' },
];
