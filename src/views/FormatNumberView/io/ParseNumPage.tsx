import { parseNum } from '@peter-present/format-number';
import Link from 'src/components/AppLink';
import { useMemo, useState } from 'react';
import { ArticleLI, ArticleUL } from 'src/components/box/ArticleBox';
import TitleBox from 'src/components/box/TitleBox';
import ElementItem from 'src/components/format-number/ElementItem';
import ExampleResult from 'src/components/format-number/ExampleResult';
import { Input } from 'src/components/shadcn/input';
import { useDebounceValue } from 'src/hooks/useDebounce';
import { useMessages } from 'src/i18n/client';
import { formatNumberMessages } from 'src/i18n/messages/formatNumber/client';

export default function ParseNumPage() {
  const t = useMessages(formatNumberMessages);
  const [value, setValue] = useState('0');
  const [debounceValue] = useDebounceValue(value, 500);

  const result = useMemo(() => {
    return parseNum(debounceValue);
  }, [debounceValue]);

  const fnText = useMemo(() => {
    return `parseNum(${debounceValue})`;
  }, [debounceValue]);

  return (
    <ElementItem
      id="parseNum"
      title={
        <>
          <span className="text-keyword">function</span> <span className="text-name">parseNum</span>
          (<span className="text-params">value</span>:{' '}
          <Link href="/blog/format-number/types#NumberType">
            <span className="font-semibold hover:underline">NumberType</span>
          </Link>
          , <span className="text-params">options</span>:{' '}
          <Link href="/blog/format-number/types#ParseNumberParamsType">
            <span className="font-semibold hover:underline">ParseNumberParamsType</span> = {'{}'}
          </Link>
          ): string
        </>
      }
      description={t.fn.parseNum.description}
    >
      <p className="my-4 text-lg font-bold">{t.params}</p>
      <ArticleUL className="list-disc">
        <ArticleLI isFirst>
          <span>
            <span className="text-params">value</span> (
            <Link href="/blog/format-number/types#NumberType">
              <span className="font-semibold hover:underline">NumberType</span>
            </Link>
            )
          </span>
          {`: ${t.fn.parseNum.params.value}`}
        </ArticleLI>
      </ArticleUL>
      <p className="my-4 text-lg font-bold">{t.returns}</p>
      <p>{t.fn.parseNum.returns}</p>
      <p className="my-4 text-lg font-bold">{t.example}</p>
      <TitleBox
        title="value"
        value={
          <Input
            placeholder={t.numberPlaceholder}
            onChange={(event) => setValue(event.target.value)}
            value={value}
          />
        }
      />
      <ExampleResult code={fnText} result={result} />
    </ElementItem>
  );
}
