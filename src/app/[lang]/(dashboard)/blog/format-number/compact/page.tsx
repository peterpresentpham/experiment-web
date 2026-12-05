import { Metadata } from 'next';
import CompactPage from 'src/views/FormatNumberView/compact';
import FormatNumberPage, {
  formatNumberMetadata,
} from 'src/views/FormatNumberView/FormatNumberPage';

export function generateMetadata(): Promise<Metadata> {
  return formatNumberMetadata('compact');
}

export default function Page() {
  return (
    <FormatNumberPage slug="compact">
      <CompactPage />
    </FormatNumberPage>
  );
}
