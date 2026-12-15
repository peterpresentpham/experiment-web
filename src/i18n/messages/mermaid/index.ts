import { defineMessages } from '../../define';
import { mermaidEn } from './en';
import type { TMermaidMessages } from './type';
import { mermaidVi } from './vi';

// Both locales, for Server Components. Client code imports from './client' instead.
export const mermaidMessages = defineMessages<TMermaidMessages>({ en: mermaidEn, vi: mermaidVi });
