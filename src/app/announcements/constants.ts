export interface IChip {
  id: number;
  title: string;
  sortFields?: IChip[];
}

export const filterChips: IChip[] = [
  {
    id: 1,
    title: "Аккаунты"
  },
  {
    id: 2,
    title: "Гемы",
    sortFields: [
      {
        id: 1,
        title: "30 гемов"
      },
      {
        id: 2,
        title: "80 гемов"
      },
      {
        id: 3,
        title: "110 гемов"
      },
      {
        id: 4,
        title: "150 гемов"
      },
      {
        id: 5,
        title: "170 гемов"
      },
      {
        id: 6,
        title: "200 гемов"
      },
      {
        id: 7,
        title: "360 гемов"
      }
    ],
  },
  {
    id: 3,
    title: "Буст"
  },
  {
    id: 4,
    title: "Донаты"
  },
];