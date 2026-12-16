'use client';

import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { groupsOf, isGroup, toggleMember } from 'src/services/mermaid/flowchart.groups';
import { plainLabel } from 'src/services/mermaid/label-format';
import { TFlowchart } from 'src/types/mermaid.type';

type TProps = {
  chart: TFlowchart;
  id: string;
  onChange: (chart: TFlowchart) => void;
};

/** One button per group, pressed when the node is a member of it. */
export default function GroupToggles({ chart, id, onChange }: TProps) {
  const { panel } = useMessages(mermaidMessages);
  if (isGroup(chart, id)) return null;

  return groupsOf(chart).map((group) => {
    const isMember = group.members.includes(id);
    return (
      <Button
        key={group.id}
        size="sm"
        variant={isMember ? 'secondary' : 'outline'}
        aria-pressed={isMember}
        title={
          isMember
            ? panel.leaveGroup(plainLabel(group.label))
            : panel.joinGroup(plainLabel(group.label))
        }
        onClick={() => onChange(toggleMember(chart, group.id, id, panel.member))}
      >
        {isMember ? '✓ ' : '+ '}
        {plainLabel(group.label)}
      </Button>
    );
  });
}
