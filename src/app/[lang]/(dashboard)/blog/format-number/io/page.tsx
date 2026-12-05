import { Metadata } from 'next';
import IOPage from 'src/views/FormatNumberView/io';
import FormatNumberPage, {
  formatNumberMetadata,
} from 'src/views/FormatNumberView/FormatNumberPage';

export function generateMetadata(): Promise<Metadata> {
  return formatNumberMetadata('io');
}

export default function Page() {
  return (
    <FormatNumberPage slug="io">
      <IOPage />
    </FormatNumberPage>
  );
}
