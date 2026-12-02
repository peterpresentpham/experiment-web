import {
  closestCenter,
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, horizontalListSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import { Settings } from 'lucide-react';
import IconDialogTrigger from 'src/components/AppDialog/components/IconDialogTrigger';
import { MouseEvent } from 'react';
import { Button } from 'src/components/shadcn/button';
import { Dialog, DialogContent, DialogHeader } from 'src/components/shadcn/dialog';
import { DIALOG_KEY } from 'src/configs/constance';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common';
import { pikachuMessages } from 'src/i18n/messages/pikachu';
import { useDialogStore } from 'src/states/dialog.state';
import { usePikachuSend } from 'src/state-machine/pikachu.state-machine';
import { usePikachuStore } from 'src/states/pikachu.state';
import { PikachuMachineEvent, TPikachuTransform } from 'src/types/pikachu.type';
import BoardSizeConfig from './BoardSizeConfig';
import GameTypeConfig from './GameTypeConfig';
import ImgTypeConfig from './ImgTypeConfig';
import LineConfig from './LineConfig';
import PikachuConfigProvider, { usePikachuConfigContext } from './pikachuConfig.context';
import RoundConfig from './RoundConfig';

function PikachuConfigDialogLayout() {
  const { dialog, setDialog } = useDialogStore();
  const {
    metadata,
    fn: { setMetadata },
  } = usePikachuStore();
  const {
    size,
    numberOfLines,
    imgType,
    rounds,
    gameType,
    stacked,
    fn: { setSize, setNumberOfLines, setImgType, setRounds, setGameType, setStacked },
  } = usePikachuConfigContext();
  const send = usePikachuSend();
  const { config: text } = useMessages(pikachuMessages);
  const { actions } = useMessages(commonMessages);

  function onSaveConfig(event: MouseEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rounds.length == 0) return;

    // The current board was built for the old size, image set and rules, so any change restarts.
    const isChanged =
      size.numberOfRows != metadata.numberOfRows ||
      size.numberOfColumns != metadata.numberOfColumns ||
      numberOfLines != metadata.numberOfLines ||
      imgType != metadata.imgType ||
      gameType != metadata.gameType ||
      stacked != metadata.stacked ||
      rounds.join() != metadata.roundList.join();

    setMetadata({
      numberOfRows: size.numberOfRows,
      numberOfColumns: size.numberOfColumns,
      numberOfLines,
      imgType,
      roundList: rounds,
      gameType,
      stacked,
    });
    if (isChanged) send({ type: PikachuMachineEvent.CREATE, mode: 'newGame' });
    setDialog(DIALOG_KEY.pikachuConfigDialog, false);
  }

  function onOpenChange(open: boolean) {
    setDialog(DIALOG_KEY.pikachuConfigDialog, open);
  }

  function onCancel() {
    setSize({ numberOfRows: metadata.numberOfRows, numberOfColumns: metadata.numberOfColumns });
    setNumberOfLines(metadata.numberOfLines);
    setImgType(metadata.imgType);
    setRounds(metadata.roundList);
    setGameType(metadata.gameType);
    setStacked(metadata.stacked);
    onOpenChange(false);
  }

  return (
    <Dialog open={dialog[DIALOG_KEY.pikachuConfigDialog]} onOpenChange={onOpenChange}>
      <IconDialogTrigger label={actions.config} icon={Settings} />
      <DialogContent>
        <DialogHeader>{text.title}</DialogHeader>
        <form onSubmit={onSaveConfig} className="scroll-hidden max-h-[75vh] overflow-auto">
          <div className="fixed right-0 left-0 flex items-center justify-between bg-background px-6 py-2 shadow-2xl">
            <Button type="button" onClick={onCancel} variant="outline" className="mr-2">
              {actions.cancel}
            </Button>
            <Button type="submit" disabled={rounds.length == 0}>
              {actions.save}
            </Button>
          </div>
          <BoardSizeConfig />
          <ImgTypeConfig />
          <LineConfig />
          <GameTypeConfig />
          <RoundConfig />
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PikachuConfigDialogDndLayout() {
  const {
    rounds,
    fn: { setRounds },
  } = usePikachuConfigContext();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 1,
      },
    })
  );

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    if (over.id == 'pikachu-config-droppable') {
      setRounds((rounds) => {
        return [active.id as TPikachuTransform, ...rounds];
      });
    } else {
      setRounds((rounds) => {
        const oldIndex = rounds.indexOf(active.id as TPikachuTransform);
        const newIndex = rounds.indexOf(over.id as TPikachuTransform);

        return arrayMove(rounds, oldIndex, newIndex);
      });
    }
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={rounds} strategy={horizontalListSortingStrategy}>
        <PikachuConfigDialogLayout />
      </SortableContext>
    </DndContext>
  );
}

export default function PikachuConfigDialog() {
  return (
    <PikachuConfigProvider>
      <PikachuConfigDialogDndLayout />
    </PikachuConfigProvider>
  );
}
