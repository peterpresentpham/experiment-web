'use client';

import { Editor, EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { useState } from 'react';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { DOCS_EXTENSIONS, parseDocs, serializeDocs } from 'src/services/mermaid/docs-markdown';
import DocsToolbar from './DocsToolbar';

type TProps = {
  /** Read once: from then on the editor holds the docs. */
  initialDocs: string;
  onChange: (docs: string) => void;
};

/** Formatted docs, typed as in a word processor and kept as Markdown. */
export default function DocsEditor({ initialDocs, onChange }: TProps) {
  const text = useMessages(mermaidMessages).docs;
  // Opening docs written elsewhere must not restyle them: their own text stays until an edit.
  const [opened] = useState(() => ({
    docs: initialDocs,
    written: serializeDocs(parseDocs(initialDocs)),
  }));

  const editor: Editor = useEditor({
    // Left out, Next.js gets no editor on the first render. This only ever runs in the browser.
    immediatelyRender: true,
    extensions: DOCS_EXTENSIONS,
    content: parseDocs(initialDocs),
    editorProps: {
      attributes: {
        class: 'docs-content',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': text.editor,
      },
      // Text copied from a Markdown file arrives formatted.
      handlePaste(view, event) {
        const data = event.clipboardData;
        const plain = data?.getData('text/plain');
        if (
          !plain ||
          data?.getData('text/html') ||
          view.state.selection.$from.parent.type.spec.code
        )
          return false;
        const blocks = parseDocs(plain).content ?? [];
        // A single paragraph goes into the line at the caret instead of splitting it.
        const isInline = blocks.length === 1 && blocks[0].type === 'paragraph';
        const content = isInline ? (blocks[0].content ?? []) : blocks;
        return editor.commands.insertContent(content);
      },
    },
    onUpdate: ({ editor: changed }) => {
      const written = serializeDocs(changed.getJSON());
      onChange(written === opened.written ? opened.docs : written);
    },
  });
  const isEmpty = useEditorState({ editor, selector: (state) => state.editor.isEmpty });

  return (
    <>
      <DocsToolbar editor={editor} />
      <div className="relative min-h-0 flex-1 overflow-y-auto text-sm">
        {isEmpty && (
          <p
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 px-4 py-3 text-muted-foreground"
          >
            {text.placeholder}
          </p>
        )}
        <EditorContent editor={editor} className="h-full" />
      </div>
    </>
  );
}
