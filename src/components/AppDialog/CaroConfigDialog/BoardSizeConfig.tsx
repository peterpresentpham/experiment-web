import { TitleContainer } from 'src/components/box/TitleBox';
import OptionGroup from 'src/components/input/OptionGroup';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';
import type { TCaroSizeBoard } from 'src/types/caro.type';
import { useCaroConfigContext } from './caroConfig.context';

const SIZES: Array<TCaroSizeBoard> = [3, 10, 15, 20];

export default function BoardSizeConfig() {
  const {
    size,
    fn: { setSize },
  } = useCaroConfigContext();
  const { config: text } = useMessages(caroMessages);

  return (
    <TitleContainer className="mt-2" title={text.board}>
      <OptionGroup
        label={text.board}
        options={SIZES.map((value) => ({ value, label: `${value}x${value}` }))}
        value={size}
        onChange={setSize}
      />
    </TitleContainer>
  );
}
