'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/shadcn/select';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import type { TMermaidTemplate } from 'src/i18n/messages/mermaid/type';
import { useMermaidStore } from 'src/states/mermaid.state';

/** A select that acts as a menu: picking a template puts it on the page. */
export default function TemplateSelect() {
  const { templates } = useMessages(mermaidMessages);
  const setCode = useMermaidStore((state) => state.fn.setCode);
  const names = Object.keys(templates.names) as TMermaidTemplate[];

  return (
    <Select
      value=""
      onValueChange={(template) => setCode(templates.code[template as TMermaidTemplate])}
    >
      <SelectTrigger size="sm" aria-label={templates.label}>
        <SelectValue placeholder={templates.label} />
      </SelectTrigger>
      <SelectContent>
        {names.map((template) => (
          <SelectItem key={template} value={template}>
            {templates.names[template]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
