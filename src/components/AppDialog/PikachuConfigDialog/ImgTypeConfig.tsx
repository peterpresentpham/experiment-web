import { TitleContainer } from 'src/components/box/TitleBox';
import OptionGroup from 'src/components/input/OptionGroup';
import { pikachuImageSets } from 'src/configs/pikachu.constance';
import { useMessages } from 'src/i18n/client';
import { pikachuMessages } from 'src/i18n/messages/pikachu/client';
import { usePikachuConfigContext } from './pikachuConfig.context';

export default function ImgTypeConfig() {
  const {
    imgType,
    fn: { setImgType },
  } = usePikachuConfigContext();
  const { config: text } = useMessages(pikachuMessages);

  return (
    <TitleContainer className="mt-2" title={text.imageType}>
      <OptionGroup
        label={text.imageType}
        options={pikachuImageSets.map((value) => ({ value, label: text.imageSets[value] }))}
        value={imgType}
        onChange={setImgType}
      />
    </TitleContainer>
  );
}
