import { Timer } from 'lucide-react';
import { TProcessTime } from 'src/types/process.type';
import { useMessages } from 'src/i18n/client';
import { processMessages } from 'src/i18n/messages/process/client';

interface TBlockTaskItemProps {
  index?: number;
  item: TProcessTime;
}

function BlockTaskItem({ index, item }: TBlockTaskItemProps) {
  const { item: text } = useMessages(processMessages);
  const subProgress = (item.runtime / item.executionTime) * 100;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        {index != undefined ? (
          <span className="text-muted-foreground">{text.task(index + 1)}</span>
        ) : (
          <div />
        )}
        <span className="font-medium">
          T+{item.arrivalTime} ({item.executionTime}ms)
        </span>
      </div>
      <div className="h-1 overflow-hidden bg-muted">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${subProgress}%` }}
        />
      </div>
    </div>
  );
}

interface TProps {
  onlyShowCurrentBlockTask?: boolean;
  data: Array<TProcessTime>;
  currentBlockTaskIndex: number;
}

export default function BlockTaskList({
  onlyShowCurrentBlockTask,
  data,
  currentBlockTaskIndex,
}: TProps) {
  const { item: text } = useMessages(processMessages);
  if (data[currentBlockTaskIndex] == undefined && onlyShowCurrentBlockTask == true) return null;

  const content =
    onlyShowCurrentBlockTask == true ? (
      <div className="space-y-2">
        <BlockTaskItem item={data[currentBlockTaskIndex]} />
      </div>
    ) : (
      <div className="space-y-2">
        {data.map((item, index) => {
          return <BlockTaskItem key={index} index={index} item={item} />;
        })}
      </div>
    );

  return (
    <div className="bg-muted/60 p-2">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
        <Timer size={12} />
        {onlyShowCurrentBlockTask ? text.nextTask : text.blockedTasks(data.length)}
      </p>
      {content}
    </div>
  );
}
