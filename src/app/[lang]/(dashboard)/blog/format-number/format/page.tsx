import { Metadata } from 'next';
import FormatPage from 'src/views/FormatNumberView/format';
import FormatNumberPage, {
  formatNumberMetadata,
} from 'src/views/FormatNumberView/FormatNumberPage';

export function generateMetadata(): Promise<Metadata> {
  return formatNumberMetadata('format');
}

export default function Page() {
  return (
    <FormatNumberPage slug="format">
      <FormatPage />
    </FormatNumberPage>
  );
}
