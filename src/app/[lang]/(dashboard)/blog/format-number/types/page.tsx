import { Metadata } from 'next';
import TypesPage from 'src/views/FormatNumberView/types';
import FormatNumberPage, {
  formatNumberMetadata,
} from 'src/views/FormatNumberView/FormatNumberPage';

export function generateMetadata(): Promise<Metadata> {
  return formatNumberMetadata('types');
}

export default function Page() {
  return (
    <FormatNumberPage slug="types">
      <TypesPage />
    </FormatNumberPage>
  );
}
