import { ReactNode } from 'react';
import { cn } from 'src/lib/utils';

type TProps = {
  title: string;
  /** What must always be in sight, such as whose turn it is. */
  status?: ReactNode;
  /** Scores and other numbers: beside the title, or in a slim row of their own on phones. That row keeps
   * its height whatever it holds, so that the board below never moves. */
  stats?: ReactNode;
  tools?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
};

// Presentational layout shared by the board games; each game owns its own logic and slots.
export default function GameToolbar(props: TProps) {
  const { title, status, stats, tools, actions, children, className } = props;

  return (
    <div className={cn('flex flex-col gap-2 rounded-xl border bg-card p-2 sm:p-3', className)}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="pl-1 text-base font-semibold tracking-tight whitespace-nowrap sm:text-lg">
          {title}
        </h1>
        {status}
        {stats && (
          <div className="order-last flex w-full scrollbar-none items-center gap-1.5 overflow-x-auto *:shrink-0 sm:order-none sm:w-auto sm:flex-wrap sm:overflow-visible">
            {stats}
          </div>
        )}
        {/* ml-auto keeps the tools on the right when they wrap below the title. */}
        <div className="ml-auto flex items-center gap-1">
          {tools}
          {actions && <div className="ml-1 flex items-center gap-1.5">{actions}</div>}
        </div>
      </div>
      {children}
    </div>
  );
}
