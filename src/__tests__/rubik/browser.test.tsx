// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import AlgorithmBrowser, {
  TBrowserItem,
  TBrowserLabels,
} from 'src/views/Rubik3x3View/AlgorithmBrowser';
import RubikToc from 'src/views/Rubik3x3View/RubikToc';
import { afterEach, describe, expect, it } from 'vitest';

afterEach(cleanup);

const LABELS: TBrowserLabels = {
  placeholder: 'Search',
  hint: 'hint',
  kinds: { all: 'All', oll: 'OLL', pll: 'PLL', f2l: 'F2L' },
  sets: { full: 'All cases', core: 'Core only' },
  results: '{count} cases',
  empty: 'Nothing found',
  clear: 'Clear',
};

const ITEMS: Array<TBrowserItem> = [
  {
    key: 'oll-27',
    kind: 'oll',
    set: 'core',
    texts: ['OLL 27', 'Sune'],
    algs: ["R U R' U R U2' R'"],
    node: <p>card OLL 27</p>,
  },
  {
    key: 'oll-30',
    kind: 'oll',
    set: 'full',
    texts: ['OLL 30'],
    algs: ["F U R U2 R' U' R U2 R' U' F'"],
    node: <p>card OLL 30</p>,
  },
  {
    key: 'pll-T',
    kind: 'pll',
    set: 'full',
    texts: ['T-perm'],
    algs: ["R U R' U' R' F R2 U' R' U' R U R' F'"],
    node: <p>card T-perm</p>,
  },
];

function renderBrowser(props: Partial<{ initialQuery: string }> = {}) {
  return render(<AlgorithmBrowser items={ITEMS} labels={LABELS} initialQuery="" {...props} />);
}

describe('AlgorithmBrowser', () => {
  it('shows every card and the count at first', () => {
    renderBrowser();
    expect(screen.getAllByText(/^card /)).toHaveLength(3);
    expect(screen.getByText('3 cases')).toBeTruthy();
  });

  it('narrows by a typed name', () => {
    renderBrowser();
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'sune' } });
    expect(screen.getAllByText(/^card /).map((node) => node.textContent)).toEqual(['card OLL 27']);
    expect(screen.getByText('1 cases')).toBeTruthy();
  });

  it('narrows by pasted moves', () => {
    renderBrowser();
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: "R U R' U'" } });
    expect(screen.getAllByText(/^card /).map((node) => node.textContent)).toEqual(['card T-perm']);
  });

  it('narrows by kind and by the core set', () => {
    renderBrowser();
    fireEvent.click(screen.getByRole('button', { name: /^OLL/ }));
    expect(screen.getAllByText(/^card /)).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Core only' }));
    expect(screen.getAllByText(/^card /).map((node) => node.textContent)).toEqual(['card OLL 27']);
  });

  it('starts from the query it is given and offers a way out of an empty result', () => {
    renderBrowser({ initialQuery: 'zzz' });
    expect(screen.getByText('Nothing found')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getAllByText(/^card /)).toHaveLength(3);
  });
});

describe('RubikToc', () => {
  const chapters = [
    {
      id: 'cross',
      title: 'Cross',
      href: '/blog/rubik3x3/cross',
      sections: [
        { id: 'cross-direct', title: 'Straight to the bottom' },
        { id: 'cross-inspection', title: 'Inspection' },
      ],
    },
    {
      id: 'f2l',
      title: 'F2L',
      href: '/blog/rubik3x3/first-two-layers',
      sections: [{ id: 'f2l-corners', title: 'Corners' }],
    },
  ];

  function renderToc() {
    // jsdom has no layout: put each heading 1000px below the previous one, the first at the top.
    [chapters[0], ...chapters[0].sections].forEach(({ id }, index) => {
      const heading = document.createElement('h2');
      heading.id = id;
      heading.getBoundingClientRect = () => ({ top: index * 1000 }) as DOMRect;
      document.body.append(heading);
    });
    return render(
      <RubikToc
        chapters={chapters}
        currentId="cross"
        labels={{ contents: 'Contents', open: 'Open' }}
        links={[]}
      />
    );
  }

  afterEach(() => {
    // Unmount first: the open drawer lives in a portal under <body>.
    cleanup();
    document.body.innerHTML = '';
  });

  it('links chapter pages from a drawer and lists the sections of this page only', () => {
    renderToc();
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    const other = screen.getByRole('link', { name: 'F2L' });
    expect(other.getAttribute('href')).toBe('/blog/rubik3x3/first-two-layers');
    expect(screen.getByRole('link', { name: 'Inspection' }).getAttribute('href')).toBe(
      '#cross-inspection'
    );
    expect(screen.queryByRole('link', { name: 'Corners' })).toBeNull();
  });

  it('closes the drawer after a section is picked', () => {
    renderToc();
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    fireEvent.click(screen.getByRole('link', { name: 'Inspection' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
