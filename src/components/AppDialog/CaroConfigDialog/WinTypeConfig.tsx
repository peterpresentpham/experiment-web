import { TitleContainer } from 'src/components/box/TitleBox';
import OptionGroup from 'src/components/input/OptionGroup';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';
import { useCaroConfigContext } from './caroConfig.context';

export default function WinTypeConfig() {
  const {
    winMode,
    fn: { setWinMode },
  } = useCaroConfigContext();
  const { config: text } = useMessages(caroMessages);

  return (
    <TitleContainer className="mt-2" title={text.winType}>
      <OptionGroup
        label={text.winType}
        options={[
          { value: 'blockOpponent', label: text.blockByOpponent },
          { value: 'non-blockOpponent', label: text.notBlockByOpponent },
        ]}
        value={winMode}
        onChange={setWinMode}
      />
    </TitleContainer>
  );
}
