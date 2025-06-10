interface IProps {
  params: Promise<{ id: string }>;
}

export default function SellerPage({ params }: IProps) {
  console.log(params);
  return <main>Hello Seller</main>;
}
