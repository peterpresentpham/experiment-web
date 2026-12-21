'use client';

import { Download } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/shadcn/select';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

export type TExportFormat = 'svg' | 'png' | 'md' | 'docx';

const FORMATS: TExportFormat[] = ['svg', 'png', 'md', 'docx'];

/** A select that acts as a menu: picking a format exports it and the label comes back. */
export default function ExportSelect({ onExport }: { onExport: (format: TExportFormat) => void }) {
  const { actions } = useMessages(mermaidMessages);

  return (
    // Held at no value: it is a menu, and shows its name again after each export.
    <Select value="" onValueChange={(format) => onExport(format as TExportFormat)}>
      <SelectTrigger size="sm" aria-label={actions.export} className="font-medium">
        <SelectValue
          placeholder={
            <>
              <Download /> {actions.export}
            </>
          }
        />
      </SelectTrigger>
      <SelectContent align="end">
        {FORMATS.map((format) => (
          <SelectItem key={format} value={format}>
            {actions.formats[format]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
