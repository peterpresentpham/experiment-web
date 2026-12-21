import { TDocumentPage } from 'src/services/mermaid/document';
import { withGroups } from 'src/services/mermaid/flowchart.groups';
import { TMermaidTab } from 'src/types/mermaid.type';

/**
 * The pages as they are written to a file: an untouched page is a blank flowchart, and the regions
 * of older versions are groups, also on pages not opened since.
 */
export function pagesOf(
  tabs: TMermaidTab[],
  text: { firstName: string; blank: string; member: string }
): TDocumentPage[] {
  return tabs.map((tab) => ({
    name: tab.name ?? text.firstName,
    code: tab.code === null ? text.blank : withGroups(tab.code, text.member),
    docs: tab.docs,
    level: tab.level,
  }));
}
