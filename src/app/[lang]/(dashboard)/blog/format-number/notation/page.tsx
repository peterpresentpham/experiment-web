import { Metadata } from 'next';
import NotationPage from 'src/views/FormatNumberView/notation';
import FormatNumberPage, {
  formatNumberMetadata,
} from 'src/views/FormatNumberView/FormatNumberPage';

export function generateMetadata(): Promise<Metadata> {
  return formatNumberMetadata('notation');
}

export default function Page() {
  return (
    <FormatNumberPage slug="notation">
      <NotationPage />
    </FormatNumberPage>
  );
}
