import { TFormatNumberSlug } from 'src/configs/blog.config';

type TTopicText = { title: string; description: string };

export type TBlogMessages = {
  meta: { title: string; description: string };
  title: string;
  intro: string;
  home: string;
  topics: {
    thesis: TTopicText;
    formatNumber: TTopicText;
    rubik: TTopicText;
    chess: TTopicText;
    caro: TTopicText;
  };
  thesis: {
    contents: string;
    metaTitle: string;
    metaDescription: string;
    breadcrumb: string;
    loading: string;
  };
  formatNumber: {
    title: string;
    docs: string;
    pages: Record<TFormatNumberSlug, string>;
    /** What each page is about, for search results. */
    descriptions: Record<TFormatNumberSlug, string>;
  };
  chess: { title: string; metaTitle: string; description: string };
  caro: { title: string; description: string };
  rubik: {
    title: string;
    metaTitle: string;
    description: string;
    algorithmsTitle: string;
    algorithmsDescription: string;
    algorithmsBreadcrumb: string;
    player: {
      show: string;
      hide: string;
      loading: string;
      error: string;
      play: string;
      pause: string;
      replay: string;
      toStart: string;
      toEnd: string;
      stepBack: string;
      stepForward: string;
      progress: string;
      speed: string;
      moves: string;
    };
  };
};
