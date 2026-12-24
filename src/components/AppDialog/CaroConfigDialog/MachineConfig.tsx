import { Brain } from 'lucide-react';
import { toast } from 'sonner';
import { TitleContainer } from 'src/components/box/TitleBox';
import OptionGroup from 'src/components/input/OptionGroup';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';
import { cn } from 'src/lib/utils';
import { useCaroExperienceStore } from 'src/states/caro-experience.state';
import { TCaroMachineLevel, TTurn } from 'src/types/caro.type';
import { useCaroConfigContext } from './caroConfig.context';

const LEVELS: Array<TCaroMachineLevel> = ['easy', 'medium', 'hard', 'hell'];

export default function MachineConfig() {
  const {
    playMode,
    machineLevel,
    machineTurn,
    fn: { setMachineLevel, setMachineTurn },
  } = useCaroConfigContext();
  const { config: text, learning } = useMessages(caroMessages);
  const memoryCount = useCaroExperienceStore((state) => state.entries.length);
  const isLearning = useCaroExperienceStore((state) => state.isLearning);
  const clearMemory = useCaroExperienceStore((state) => state.fn.clear);
  const hellEngines = useCaroExperienceStore((state) => state.hellEngines);
  const isEngineMissing = hellEngines?.rapfi == 'failed' && hellEngines.tengen == 'failed';

  if (playMode != 'machine') return null;

  function onClearMemory() {
    clearMemory();
    toast.info(learning.cleared);
  }

  return (
    <>
      <TitleContainer className="mt-2" title={text.machineLevel}>
        <OptionGroup
          label={text.machineLevel}
          options={LEVELS.map((value) => ({ value, label: text.levels[value] }))}
          value={machineLevel}
          onChange={setMachineLevel}
        />
        {machineLevel == 'hell' && (
          <p className="w-full text-sm text-muted-foreground">
            {isEngineMissing ? text.hellHint.missing : text.hellHint.engine} {text.hellHint.report}
          </p>
        )}
      </TitleContainer>
      <TitleContainer className="mt-2" title={text.firstMove}>
        <OptionGroup<TTurn>
          label={text.firstMove}
          options={[
            { value: 1, label: text.firstMoveYou },
            { value: 0, label: text.firstMoveMachine },
          ]}
          value={machineTurn}
          onChange={setMachineTurn}
        />
      </TitleContainer>
      <TitleContainer
        className="mt-2"
        title={text.memory}
        contentProps={{ className: 'justify-between' }}
      >
        <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          <Brain size={16} className={cn('shrink-0', isLearning && 'animate-pulse text-primary')} />
          {isLearning ? text.memoryLearning : text.memoryCount(memoryCount)}
        </p>
        {memoryCount > 0 && (
          <Button variant="outline" size="sm" onClick={onClearMemory}>
            {text.clearMemory}
          </Button>
        )}
      </TitleContainer>
    </>
  );
}
