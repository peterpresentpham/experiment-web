import { TitleContainer } from 'src/components/box/TitleBox';
import OptionGroup from 'src/components/input/OptionGroup';
import { useMessages } from 'src/i18n/client';
import { pikachuMessages } from 'src/i18n/messages/pikachu/client';
import { usePikachuConfigContext } from './pikachuConfig.context';

export default function LineConfig() {
  const {
    numberOfLines,
    fn: { setNumberOfLines },
  } = usePikachuConfigContext();
  const { config: text } = useMessages(pikachuMessages);

  return (
    <TitleContainer className="mt-2" title={text.lines}>
      <OptionGroup
        label={text.lines}
        options={[2, 3].map((value) => ({ value, label: value }))}
        value={numberOfLines}
        onChange={setNumberOfLines}
      />
    </TitleContainer>
  );
}
