import { LucideIcon } from 'lucide-react';
import { ComponentProps } from 'react';
import { Button } from 'src/components/shadcn/button';

type TProps = Omit<ComponentProps<typeof Button>, 'children' | 'aria-label' | 'size'> & {
  icon: LucideIcon;
  label: string;
};

/** A toolbar action: icon and label, or only the icon on phones so the toolbar stays in one row. */
export default function ToolbarButton({ icon: Icon, label, ...props }: TProps) {
  return (
    <Button size="sm" variant="outline" aria-label={label} title={label} {...props}>
      <Icon aria-hidden />
      <span className="hidden sm:inline">{label}</span>
    </Button>
  );
}
