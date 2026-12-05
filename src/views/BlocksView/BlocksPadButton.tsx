import { LucideIcon } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import useHoldRepeat from 'src/hooks/useHoldRepeat';

type TProps = {
  label: string;
  icon: LucideIcon;
  onPress: () => void;
  repeats?: boolean;
};

export default function BlocksPadButton({ label, icon: Icon, onPress, repeats = false }: TProps) {
  const handlers = useHoldRepeat(onPress, repeats);

  return (
    <Button
      variant="outline"
      isSound={false}
      aria-label={label}
      className="h-12 w-20"
      {...handlers}
    >
      <Icon />
    </Button>
  );
}
