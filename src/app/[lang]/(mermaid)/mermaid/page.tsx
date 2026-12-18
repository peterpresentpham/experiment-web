import { Metadata } from 'next';
import { mermaidMessages } from 'src/i18n/messages/mermaid';
import { getMessages } from 'src/i18n/server';
import { generateAppMetadata } from 'src/services';
import MermaidView from 'src/views/MermaidView';

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getMessages(mermaidMessages);
  return generateAppMetadata(meta.title, meta.description);
}

export default function Mermaid() {
  return <MermaidView />;
}
