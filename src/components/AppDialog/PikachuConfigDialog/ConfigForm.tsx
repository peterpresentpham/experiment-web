import {
  closestCenter,
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, horizontalListSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import { MouseEvent } from 'react';
import { Button } from 'src/components/shadcn/button';
import { DialogFooter } from 'src/components/shadcn/dialog';
import { DIALOG_KEY } from 'src/configs/constance';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { useDialogStore } from 'src/states/dialog.state';
import { usePikachuSend } from 'src/state-machine/pikachu.state-machine';
import { usePikachuStore } from 'src/states/pikachu.state';
import { PikachuMachineEvent, TPikachuTransform } from 'src/types/pikachu.type';
import BoardSizeConfig from './BoardSizeConfig';
import GameTypeConfig from './GameTypeConfig';
import ImgTypeConfig from './ImgTypeConfig';
import LineConfig from './LineConfig';
import { usePikachuConfigContext } from './pikachuConfig.context';
import RoundConfig from './RoundConfig';

function ConfigFields() {
  const { setDialog } = useDialogStore();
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

  function onCancel() {
    setSize({ numberOfRows: metadata.numberOfRows, numberOfColumns: metadata.numberOfColumns });
    setNumberOfLines(metadata.numberOfLines);
    setImgType(metadata.imgType);
    setRounds(metadata.roundList);
    setGameType(metadata.gameType);
    setStacked(metadata.stacked);
    setDialog(DIALOG_KEY.pikachuConfigDialog, false);
  }

  return (
    <form onSubmit={onSaveConfig} className="flex flex-col gap-3">
      <div className="scroll-slim max-h-[60dvh] overflow-auto">
        <BoardSizeConfig />
        <ImgTypeConfig />
        <LineConfig />
        <GameTypeConfig />
        <RoundConfig />
      </div>
      {/* Outside the scroll area, so the actions stay at the bottom of the dialog. */}
      <DialogFooter>
        <Button type="button" onClick={onCancel} variant="outline">
          {actions.cancel}
        </Button>
        <Button type="submit" disabled={rounds.length == 0}>
          {actions.save}
        </Button>
      </DialogFooter>
    </form>
  );
}

/** The body of the config dialog; drag and drop reorders the round rules. */
export default function ConfigForm() {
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
        <ConfigFields />
      </SortableContext>
    </DndContext>
  );
}
