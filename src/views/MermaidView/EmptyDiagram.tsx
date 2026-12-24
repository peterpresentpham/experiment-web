'use client';

import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import type { TMermaidTemplate } from 'src/i18n/messages/mermaid/type';
import { useMermaidStore } from 'src/states/mermaid.state';

const TEMPLATES: TMermaidTemplate[] = ['flowchart', 'sequence', 'class', 'er', 'state', 'gantt'];

/** Ways to begin, over a canvas without shapes. Dropping a shape still works around the buttons. */
export default function EmptyDiagram() {
  const { diagram, templates } = useMessages(mermaidMessages);
  const setCode = useMermaidStore((state) => state.fn.setCode);

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-sm text-muted-foreground">
      <p>{diagram.empty}</p>
      <p>{diagram.emptyTemplates}</p>
      <div className="flex max-w-md flex-wrap justify-center gap-2">
        {TEMPLATES.map((template) => (
          <Button
            key={template}
            size="sm"
            variant="outline"
            // The canvas takes the pointer over for panning, which would swallow the click.
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => setCode(templates.code[template])}
            className="pointer-events-auto text-foreground"
          >
            {templates.names[template]}
          </Button>
        ))}
      </div>
    </div>
  );
}
