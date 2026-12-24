import dynamic from 'next/dynamic';
import TableOfContent from 'src/components/Thesis/TableOfContent';
import ThesisReader, { TThesisPart } from 'src/components/Thesis/ThesisReader';
import ThesisConfigProvider from 'src/context/thesis-config.context';
import Abbreviation from './Abbreviation';

const Abstract = dynamic(() => import('./Abstract'));
const Acknowledgement = dynamic(() => import('./Acknowledgement'));
const Appendix = dynamic(() => import('./appendix'));
const Chapter1 = dynamic(() => import('./chapter1'));
const Chapter2 = dynamic(() => import('./chapter2'));
const Chapter3 = dynamic(() => import('./chapter3'));
const Chapter4 = dynamic(() => import('./chapter4'));
const Chapter5 = dynamic(() => import('./chapter5'));
const Chapter6 = dynamic(() => import('./chapter6'));
const References = dynamic(() => import('./References'));

const TITLE = 'Account Abstraction Wallet with Social Recovery based on Zero-Knowledge Proof';

/** The thesis as a book. Every part is on the page, because their numbers are counted across all of
 * them, but only one is shown at a time. The thesis is only written in English. */
export default function MasterThesisPage() {
  const parts: Array<TThesisPart> = [
    {
      anchor: '',
      title: 'Overview',
      content: (
        <>
          <h1 className="mb-6 text-2xl font-bold text-balance sm:text-3xl">{TITLE}</h1>
          <Abstract />
          <Acknowledgement />
          <TableOfContent id="master-thesis" firstLevel="chapter" />
          <Abbreviation className="mb-5" />
        </>
      ),
    },
    { anchor: 'chapter_chapter1', title: '1. Introduction', content: <Chapter1 /> },
    { anchor: 'chapter_chapter2', title: '2. Literature review', content: <Chapter2 /> },
    { anchor: 'chapter_chapter3', title: '3. Account abstraction', content: <Chapter3 /> },
    { anchor: 'chapter_chapter4', title: '4. Wallet architecture', content: <Chapter4 /> },
    { anchor: 'chapter_chapter5', title: '5. Implementation', content: <Chapter5 /> },
    { anchor: 'chapter_chapter6', title: '6. Conclusion', content: <Chapter6 /> },
    { anchor: 'reference', title: 'References', content: <References /> },
    { anchor: 'appendix', title: 'Appendix', content: <Appendix /> },
  ];

  return (
    <ThesisConfigProvider id="master-thesis" firstLevel="chapter">
      <ThesisReader parts={parts} />
    </ThesisConfigProvider>
  );
}
