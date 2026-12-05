import { Metadata } from 'next';
import RoundPage from 'src/views/FormatNumberView/round';
import FormatNumberPage, {
  formatNumberMetadata,
} from 'src/views/FormatNumberView/FormatNumberPage';

export function generateMetadata(): Promise<Metadata> {
  return formatNumberMetadata('round');
}

export default function Page() {
  return (
    <FormatNumberPage slug="round">
      <RoundPage />
    </FormatNumberPage>
  );
}
