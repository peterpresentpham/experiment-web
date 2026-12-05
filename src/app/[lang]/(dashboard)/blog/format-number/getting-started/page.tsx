import { Metadata } from 'next';
import GettingStartedPage from 'src/views/FormatNumberView/getting-started';
import FormatNumberPage, {
  formatNumberMetadata,
} from 'src/views/FormatNumberView/FormatNumberPage';

export function generateMetadata(): Promise<Metadata> {
  return formatNumberMetadata('getting-started');
}

export default function Page() {
  return (
    <FormatNumberPage slug="getting-started">
      <GettingStartedPage />
    </FormatNumberPage>
  );
}
