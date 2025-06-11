export const TOP_UP_COMISSION = 11;
export const WITHDRAW_COMISSION = 7;

export const topUpItems = [
  {
    id: 1,
    label: "Банковская карта / Россия",
    value: "russia",
    comission: `${TOP_UP_COMISSION}%`
  },
  {
    id: 2,
    label: "Банковская карта / Беларусь",
    value: "belarus",
    comission: `${TOP_UP_COMISSION}%`
  },
  // {
  //   id: 3,
  //   label: "Банковская карта / Украина",
  //   value: "ukraine",
  //   comission: `${TOP_UP_COMISSION}%`
  // },
  {
    id: 4,
    label: "Банковская карта / Иностранная",
    value: "foreign",
    comission: `${TOP_UP_COMISSION}%`
  },
  {
    id: 5,
    label: "СПБ",
    value: "spb",
    comission: `${TOP_UP_COMISSION}%`
  },
  {
    id: 6,
    label: "Юmoney",
    value: "umoney",
    comission: `${TOP_UP_COMISSION}%`
  },
  // {
  //   id: 7,
  //   label: "Криптовалюта",
  //   value: "cryptomus",
  //   comission: `${TOP_UP_COMISSION}%`
  // },
]

export const withdrawItems = [
  {
    id: 1,
    label: "Банковская карта / Россия",
    value: "russia",
    comission: `${WITHDRAW_COMISSION}%`
  },
  {
    id: 2,
    label: "Банковская карта / Иностранная",
    value: "foreign",
    comission: `${WITHDRAW_COMISSION}%`
  },
  {
    id: 3,
    label: "Юmoney",
    value: "umoney",
    comission: `${WITHDRAW_COMISSION}%`
  },
  // {
  //   id: 4,
  //   label: "Криптовалюта",
  //   value: "cryptomus",
  //   comission: `${WITHDRAW_COMISSION}%`
  // },
]