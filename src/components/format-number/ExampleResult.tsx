import CopyClipboard from 'src/components/CopyClipboard';
import { useMessages } from 'src/i18n/client';
import { formatNumberMessages } from 'src/i18n/messages/formatNumber/client';
import type { TFormatNumberMessages } from 'src/i18n/messages/formatNumber/type';

type TProps = {
  code: string;
  result: Parameters<TFormatNumberMessages['result']>[0];
};

/** The call built by an example, with a copy button, and what it returns. */
export default function ExampleResult({ code, result }: TProps) {
  const t = useMessages(formatNumberMessages);

  return (
    <div className="relative mt-2 min-h-20 rounded-sm bg-muted p-2">
      <CopyClipboard
        copyText={code}
        className="absolute top-2 right-2"
        iconprops={{ className: 'size-4' }}
      />
      <p>{code}</p>
      <p>{t.result(result)}</p>
    </div>
  );
}
