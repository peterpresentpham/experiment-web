'use client';

import { Editor } from '@tiptap/react';
import { Check, ExternalLink, Unlink } from 'lucide-react';
import { useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import { Input } from 'src/components/shadcn/input';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

type TProps = {
  editor: Editor;
  /** Address of the link at the caret, empty for a new one. */
  address: string;
  autoFocus: boolean;
  onDone: () => void;
};

/** "example.com" means a website, not a file next to the docs. */
const withProtocol = (address: string) =>
  /^([a-z][a-z\d+.-]*:|[/#.])/i.test(address) ? address : `https://${address}`;

export default function LinkBar({ editor, address, autoFocus, onDone }: TProps) {
  const text = useMessages(mermaidMessages).docs;
  const [value, setValue] = useState(address);

  function apply() {
    const href = withProtocol(value.trim());
    if (!value.trim()) return remove();
    const chain = editor.chain().focus();
    if (address) chain.extendMarkRange('link').setLink({ href }).run();
    else if (!editor.state.selection.empty) chain.setLink({ href }).run();
    else {
      // Nothing is selected, so the address is also the text.
      const marks = [{ type: 'link', attrs: { href } }];
      chain.insertContent({ type: 'text', text: href, marks }).run();
    }
    onDone();
  }

  function remove() {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    onDone();
  }

  return (
    <form
      className="flex items-center gap-1 border-t p-1"
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
    >
      <Input
        autoFocus={autoFocus}
        value={value}
        aria-label={text.linkAddress}
        placeholder="https://"
        className="h-7 min-w-0 flex-1"
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return;
          editor.commands.focus();
          onDone();
        }}
      />
      <Button
        type="submit"
        size="sm"
        variant="ghost"
        className="h-7"
        aria-label={text.linkApply}
        title={text.linkApply}
      >
        <Check />
      </Button>
      {address && (
        <>
          {/^https?:/i.test(address) && (
            <Button asChild size="sm" variant="ghost" className="h-7">
              <a
                href={address}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={text.linkOpen}
                title={text.linkOpen}
              >
                <ExternalLink />
              </a>
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7"
            aria-label={text.linkRemove}
            title={text.linkRemove}
            onClick={remove}
          >
            <Unlink />
          </Button>
        </>
      )}
    </form>
  );
}
