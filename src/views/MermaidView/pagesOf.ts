import { TDocumentPage } from 'src/services/mermaid/document';
import { TMermaidTab } from 'src/types/mermaid.type';

/** The pages as they are written to a file: an untouched page is a blank flowchart. */
export function pagesOf(
  tabs: TMermaidTab[],
  text: { firstName: string; blank: string }
): TDocumentPage[] {
  return tabs.map((tab) => ({ name: tab.name ?? text.firstName, code: tab.code ?? text.blank }));
}
