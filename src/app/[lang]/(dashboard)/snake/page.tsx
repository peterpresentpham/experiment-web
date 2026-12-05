import { Metadata } from 'next';
import { snakeMessages } from 'src/i18n/messages/snake';
import { getMessages } from 'src/i18n/server';
import { generateAppMetadata } from 'src/services';
import SnakeView from 'src/views/SnakeView';

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getMessages(snakeMessages);
  return generateAppMetadata(meta.title, meta.description);
}

export default function Snake() {
  return <SnakeView />;
}
