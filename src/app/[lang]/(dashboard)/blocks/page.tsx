import { Metadata } from 'next';
import { blocksMessages } from 'src/i18n/messages/blocks';
import { getMessages } from 'src/i18n/server';
import { generateAppMetadata } from 'src/services';
import BlocksView from 'src/views/BlocksView';

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getMessages(blocksMessages);
  return generateAppMetadata(meta.title, meta.description);
}

export default function Blocks() {
  return <BlocksView />;
}
