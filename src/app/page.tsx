import { CustomButton } from "@/components/CustomButton";
import { CustomParagraph } from "@/components/CustomParagraph";
import { CustomSubtitle } from "@/components/CustomSubtitle";
import { CustomTitle } from "@/components/CustomTitle";

export default function Home() {
  return (
    <main>
      <CustomTitle>Cловно шарик пломбира в летний день</CustomTitle>
      <CustomTitle as='h2'>Cловно шарик пломбира в летний день</CustomTitle>
      <CustomTitle as='h3'>Cловно шарик пломбира в летний день</CustomTitle>
      <CustomTitle as='h4'>Cловно шарик пломбира в летний день</CustomTitle>
      <CustomSubtitle>Cловно шарик пломбира в летний день</CustomSubtitle>
      <CustomParagraph>Cловно шарик пломбира в летний день</CustomParagraph>
      <CustomParagraph as='b2'>Cловно шарик пломбира в летний день</CustomParagraph>
      <CustomParagraph as='b3' >Cловно шарик пломбира в летний день</CustomParagraph>
      <CustomParagraph as='b4' >Cловно шарик пломбира в летний день</CustomParagraph>
      <CustomParagraph as='b5' >Cловно шарик пломбира в летний день</CustomParagraph>
      <CustomButton theme='outline2' isDisabled={true}>Подать объявление</CustomButton>
    </main>
  );
}
