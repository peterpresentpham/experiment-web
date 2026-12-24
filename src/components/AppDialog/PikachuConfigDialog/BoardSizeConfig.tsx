import { TitleContainer } from 'src/components/box/TitleBox';
import OptionGroup from 'src/components/input/OptionGroup';
import { useMessages } from 'src/i18n/client';
import { pikachuMessages } from 'src/i18n/messages/pikachu/client';
import { usePikachuConfigContext } from './pikachuConfig.context';

// Long side x short side. On an upright screen the board is dealt with the long side down.
const SIZES = [
  { long: 6, short: 4 },
  { long: 9, short: 6 },
  { long: 16, short: 9 },
];

export default function BoardSizeConfig() {
  const {
    size,
    fn: { setSize },
  } = usePikachuConfigContext();
  const { config: text } = useMessages(pikachuMessages);
  const isUpright = size.numberOfRows > size.numberOfColumns;

  function onChange(value: number) {
    const { long, short } = SIZES.find((item) => item.long == value)!;
    setSize(
      isUpright
        ? { numberOfRows: long, numberOfColumns: short }
        : { numberOfRows: short, numberOfColumns: long }
    );
  }

  return (
    <TitleContainer title={text.board}>
      <OptionGroup
        label={text.board}
        options={SIZES.map(({ long, short }) => ({
          value: long,
          label: isUpright ? `${short}x${long}` : `${long}x${short}`,
        }))}
        value={Math.max(size.numberOfRows, size.numberOfColumns)}
        onChange={onChange}
      />
    </TitleContainer>
  );
}
