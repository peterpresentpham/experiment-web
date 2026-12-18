'use client';

import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { useMermaidStore } from 'src/states/mermaid.state';
import CodeEditor from './CodeEditor';
import CopyCodeButton from './CopyCodeButton';

type TProps = {
  code: string;
  status: 'checking' | 'valid' | 'invalid';
  errorLine: number | null;
};

export default function CodePanel({ code, status, errorLine }: TProps) {
  const text = useMessages(mermaidMessages);
  const setCode = useMermaidStore((state) => state.fn.setCode);

  return (
    <>
      <CodeEditor
        value={code}
        label={text.editor.label}
        errorLine={errorLine}
        onChange={(value) => setCode(value, 'typing')}
      />
      <footer className="flex shrink-0 items-center border-t py-0.5 pr-1 pl-2 text-xs text-muted-foreground">
        <div role="status" className="flex items-center gap-1.5 [&>svg]:size-3.5">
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
        </div>
        <CopyCodeButton code={code} />
      </footer>
    </>
  );
}
