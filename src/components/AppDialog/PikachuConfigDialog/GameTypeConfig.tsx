import { Check } from 'lucide-react';
import { TitleContainer } from 'src/components/box/TitleBox';
import { Button } from 'src/components/shadcn/button';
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
      <Button
        variant={gameType == 'normal' ? 'default' : 'outline'}
        onClick={() => setGameType('normal')}
      >
        {text.normal}
      </Button>
      <Button
        variant={gameType == 'randomBoard' ? 'default' : 'outline'}
        onClick={() => setGameType('randomBoard')}
      >
        {text.randomBoard}
      </Button>
      <p className="basis-full text-xs text-muted-foreground">
        {gameType == 'randomBoard' ? text.randomBoardHint : text.normalHint}
      </p>

      <p className="mt-2 basis-full text-sm font-bold">{text.extra}</p>
      <Button
        variant={stacked ? 'default' : 'outline'}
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
