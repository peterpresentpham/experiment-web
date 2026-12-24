import { Check } from 'lucide-react';
import { TitleContainer } from 'src/components/box/TitleBox';
import OptionGroup from 'src/components/input/OptionGroup';
import { Button } from 'src/components/shadcn/button';
import { cn } from 'src/lib/utils';
import { usePikachuConfigContext } from './pikachuConfig.context';
import { useMessages } from 'src/i18n/client';
import { pikachuMessages } from 'src/i18n/messages/pikachu/client';

// Stacking is an add-on to either game type, so it sits in the same box as a separate toggle.
export default function GameTypeConfig() {
  const {
    gameType,
    stacked,
    fn: { setGameType, setStacked },
  } = usePikachuConfigContext();
  const { config: text } = useMessages(pikachuMessages);

  return (
    <TitleContainer className="mt-2" title={text.gameType}>
      <OptionGroup
        label={text.gameType}
        options={[
          { value: 'normal', label: text.normal },
          { value: 'randomBoard', label: text.randomBoard },
        ]}
        value={gameType}
        onChange={setGameType}
      />
      <p className="basis-full text-xs text-muted-foreground">
        {gameType == 'randomBoard' ? text.randomBoardHint : text.normalHint}
      </p>

      <p className="mt-2 basis-full text-sm font-bold">{text.extra}</p>
      <Button
        size="sm"
        variant="outline"
        className={cn(stacked && 'border-primary bg-accent text-accent-foreground')}
        aria-pressed={stacked}
        onClick={() => setStacked((value) => !value)}
      >
        {stacked && <Check />}
        {text.stacked}
      </Button>
      <p className="basis-full text-xs text-muted-foreground">{text.stackedHint}</p>
    </TitleContainer>
  );
}
