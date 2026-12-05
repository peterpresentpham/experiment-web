import { ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, Repeat, RotateCw } from 'lucide-react';
import { useMessages } from 'src/i18n/client';
import { blocksMessages } from 'src/i18n/messages/blocks/client';
import { useBlocksStore } from 'src/states/blocks.state';
import BlocksPadButton from './BlocksPadButton';

/** On-screen controls, shown on touch devices. */
export default function BlocksPad() {
  const { pad } = useMessages(blocksMessages);
  const fn = useBlocksStore((state) => state.fn);

  return (
    <div
      role="group"
      aria-label={pad.label}
      className="mx-auto hidden touch-none grid-cols-3 gap-2 select-none pointer-coarse:grid"
    >
      <BlocksPadButton label={pad.hold} icon={Repeat} onPress={fn.hold} />
      <BlocksPadButton label={pad.rotate} icon={RotateCw} onPress={() => fn.rotate(1)} />
      <BlocksPadButton label={pad.drop} icon={ArrowDownToLine} onPress={fn.hardDrop} />
      <BlocksPadButton label={pad.left} icon={ArrowLeft} onPress={() => fn.move(-1)} repeats />
      <BlocksPadButton label={pad.down} icon={ArrowDown} onPress={fn.softDrop} repeats />
      <BlocksPadButton label={pad.right} icon={ArrowRight} onPress={() => fn.move(1)} repeats />
    </div>
  );
}
