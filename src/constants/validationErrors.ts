export const validationErrors = {
  userNameError: 'Введите имя',
  emailError: {
    required: 'Введите почту',
    format: 'Неверный формат почты',
  },
  passwordError: {
    required: 'Введите пароль',
    min: 'Пароль должен быть не менее 8 символов',
    space: 'Пароль не должен содержать пробелов',
    matchesLetters: 'Пароль должен содержать буквы',
    matchesNumbers: 'Пароль должен содержать цифры',
    match: 'Пароли должны совпадать',
    sameAsOld: 'Новый пароль должен отличаться от старого',
  },
  captcha: {
    required: 'Пройдите проверку',
  },
  twoFactorAuthenticationCode: {
    required: 'Введите код',
    match: 'Код должен состоять из 6 цифр',
  },
  createAnnouncement: {
    required: "Заполните это поле",
    minPrice: "Цена должна быть положительным числом"
  }
};
