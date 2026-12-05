type TFnDoc = { description: string; params: Record<string, string>; returns: string };

export type TFormatNumberMessages = {
  params: string;
  returns: string;
  methods: string;
  example: string;
  result: (value: string) => string;
  numberPlaceholder: string;
  on: string;
  off: string;
  gettingStarted: { title: string; intro: string; arithmetic: string; installation: string };
  fn: Record<
    | 'round'
    | 'compact'
    | 'parseNum'
    | 'clearLeadingZero'
    | 'clearTrailingZero'
    | 'clearUnnecessaryZero'
    | 'scientific'
    | 'subscript'
    | 'FN',
    TFnDoc
  >;
  fnMethods: Record<'round' | 'compact' | 'prefix' | 'suffix' | 'toNumber', string>;
  types: {
    NumberType: string;
    RoundingMode: string;
    roundingModes: Record<'half' | 'up' | 'down' | 'truncate' | 'banker', string>;
    NotationMode: string;
    SignType: string;
    RoundingConfigType: string;
    rounding: string;
    precision: string;
    NumberConfigType: string;
    prefix: string;
    suffix: string;
    notation: string;
    ObjectNumberType: string;
    compactedSymbol: string;
    FormattingConfigType: string;
    isCompact: string;
    FNType: string;
    fnMembers: Record<
      'round' | 'compact' | 'notation' | 'prefix' | 'suffix' | 'toNumber' | 'toObject',
      string
    >;
    ParseNumberParamsType: string;
    fallback: string;
  };
};
