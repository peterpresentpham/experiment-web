'use client';

import { CircleAlert, CircleCheck, Copy, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from 'src/components/shadcn/button';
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
import { toFencedCode } from 'src/services/mermaid/document';
import { useMermaidStore } from 'src/states/mermaid.state';
import CodeEditor from './CodeEditor';

type TProps = {
  code: string;
  status: 'checking' | 'valid' | 'invalid';
  errorLine: number | null;
};

export default function CodePanel({ code, status, errorLine }: TProps) {
  const text = useMessages(mermaidMessages);
  const setCode = useMermaidStore((state) => state.fn.setCode);
  const templates = Object.keys(text.templates.names) as TMermaidTemplate[];

  async function copy() {
    try {
      await navigator.clipboard.writeText(toFencedCode(code));
      toast.success(text.editor.copied);
    } catch {
      toast.error(text.share.failed);
    }
  }

  return (
    <section className="flex h-80 min-h-0 min-w-0 flex-col overflow-hidden rounded-md border bg-card lg:h-auto">
      <header className="flex h-9 shrink-0 items-center gap-1 border-b pr-1 pl-2">
        <h2 className="mr-auto text-sm font-semibold">{text.editor.title}</h2>
        <Select
          value=""
          onValueChange={(template) => setCode(text.templates.code[template as TMermaidTemplate])}
        >
          <SelectTrigger size="sm" aria-label={text.templates.label} className="max-w-44 min-w-0">
            <SelectValue placeholder={text.templates.label} />
          </SelectTrigger>
          <SelectContent align="end">
            {templates.map((template) => (
              <SelectItem key={template} value={template}>
                {text.templates.names[template]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          size="sm"
          variant="ghost"
          aria-label={text.editor.copy}
          title={text.editor.copy}
          onClick={() => void copy()}
        >
          <Copy />
        </Button>
      </header>
      <CodeEditor
        value={code}
        label={text.editor.label}
        errorLine={errorLine}
        onChange={(value) => setCode(value, 'typing')}
      />
      <footer
        role="status"
        className="flex shrink-0 items-center gap-1.5 border-t px-2 py-1 text-xs text-muted-foreground [&>svg]:size-3.5"
      >
        {status === 'valid' && (
          <>
            <CircleCheck className="text-success" /> {text.editor.valid}
          </>
        )}
        {status === 'invalid' && (
          <>
            <CircleAlert className="text-destructive" />
            <span className="text-destructive">{text.editor.invalid(errorLine)}</span>
          </>
        )}
        {status === 'checking' && (
          <>
            <LoaderCircle className="animate-spin" /> {text.editor.checking}
          </>
        )}
      </footer>
    </section>
  );
}
