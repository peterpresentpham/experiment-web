'use client';

import { useState } from 'react';
import { canEditDocs } from 'src/services/mermaid/docs-markdown';
import DocsEditor from './DocsEditor';
import DocsSource from './DocsSource';

type TProps = {
  docs: string;
  onChange: (docs: string) => void;
};

/** Docs with something the editor would drop are edited as Markdown instead. */
export default function DocsPanel({ docs, onChange }: TProps) {
  // Decided once on opening: the field must not change while someone is typing in it.
  const [isEditable] = useState(() => canEditDocs(docs));
  return isEditable ? (
    <DocsEditor initialDocs={docs} onChange={onChange} />
  ) : (
    <DocsSource docs={docs} onChange={onChange} />
  );
}
