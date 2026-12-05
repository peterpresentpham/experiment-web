import type { TFormatNumberMessages } from './type';

export const formatNumberEn: TFormatNumberMessages = {
  params: 'Params',
  returns: 'Returns',
  methods: 'Methods',
  example: 'Example',
  result: (value) => `Result: ${value}`,
  numberPlaceholder: 'Number',
  on: 'ON',
  off: 'OFF',
  gettingStarted: {
    title: 'Getting started',
    intro:
      'A lightweight, zero-dependency JavaScript/TypeScript library for precise number formatting. Designed for financial applications, crypto dashboards, and scientific data where precision is paramount.',
    arithmetic:
      'Unlike standard libraries that rely on floating-point math, the library uses internal string-based arithmetic to handle numbers of any size (string, number and bigint) without losing a single decimal place.',
    installation: 'Installation',
  },
  fn: {
    round: {
      description: 'Rounds a number based on the specified precision and rounding mode.',
      params: {
        value: 'The value to be rounded. Can be a number, string, or bigint.',
        options: 'Configuration for rounding.',
      },
      returns: '(string): The rounded number as a string.',
    },
    compact: {
      description:
        'Formats a number into a short, human-readable string with a suffix (e.g., K, M, B).',
      params: {
        value: 'The value to be compacted. Can be a number, string, or bigint.',
        options: 'Configuration for rounding the compacted value.',
      },
      returns: '(string): The compacted number with a suffix as a string.',
    },
    parseNum: {
      description:
        'Parses various input formats into a standard decimal string. Supports currencies ($€£¥), commas, underscores, scientific notation (e+), and custom subscript notation.',
      params: {
        value: 'The input value to parse. Can be a number, string, or bigint.',
        options: 'Parsing options.',
      },
      returns: '(string): A standardized decimal string (e.g., "1234.56").',
    },
    clearLeadingZero: {
      description: "Removes leading zeros from a string (e.g., '005' -> '5').",
      params: { value: 'The number string to clean.' },
      returns: '(string): The cleaned number string.',
    },
    clearTrailingZero: {
      description: "Removes trailing zeros from a decimal string (e.g., '1.500' -> '1.5').",
      params: { value: 'The number string to clean.' },
      returns: '(string): The cleaned number string.',
    },
    clearUnnecessaryZero: {
      description: 'Removes redundant leading and trailing zeros from a number string.',
      params: { value: 'The number string to clean.' },
      returns: '(string): The cleaned number string.',
    },
    scientific: {
      description: 'Formats a number string using standard scientific notation (e.g., 1.23e+5).',
      params: { value: 'The number string to format.' },
      returns: '(string): The number string in scientific notation.',
    },
    subscript: {
      description:
        'Formats the decimal part of small numbers using subscript characters to represent leading zeros (e.g., 0.0₄123).',
      params: { value: 'The number string to format.' },
      returns: '(string): The number string in subscript notation.',
    },
    FN: {
      description: 'Fluent API for performing multiple formatting operations in a readable chain.',
      params: { value: 'The initial value to format. Can be a number, string, or bigint.' },
      returns: 'A chainable object for further formatting.',
    },
  },
  fnMethods: {
    round: 'Sets the rounding strategy and precision.',
    compact: 'Formats the number into a short, human-readable string (K, M, B).',
    prefix: 'Prepends a string (e.g., "$").',
    suffix: 'Appends a string (e.g., " units").',
    toNumber: 'Returns the final formatted string.',
  },
  types: {
    NumberType: 'Supported input types for number formatting.',
    RoundingMode: 'Strategies for rounding numbers.',
    roundingModes: {
      half: 'Round to the nearest neighbor. If equidistant, round away from zero.',
      up: 'Round towards positive infinity.',
      down: 'Round towards negative infinity.',
      truncate: 'Round towards zero.',
      banker: 'Round to the nearest even neighbor (statistical rounding).',
    },
    NotationMode: 'Modes for special numerical notation.',
    SignType: 'Possible sign values for the internal number representation.',
    RoundingConfigType: 'Configuration for rounding operations.',
    rounding: 'The rounding strategy to use.',
    precision: 'Number of decimal places to keep.',
    NumberConfigType: 'Configuration for basic number display properties.',
    prefix: "Text to prepend to the number (e.g., '$').",
    suffix: "Text to append to the number (e.g., ' units').",
    notation: 'The notation style to apply.',
    ObjectNumberType: 'Internal object structure containing the full formatting state.',
    compactedSymbol: "The symbol used for compact notation (e.g., 'K', 'M').",
    FormattingConfigType: 'Full configuration options for the formatNumber function.',
    isCompact: 'Whether to use compact notation (K, M, B, etc.).',
    FNType: 'Fluent API interface for chainable number formatting operations.',
    fnMembers: {
      round: 'Rounds the number based on the provided precision and strategy.',
      compact: 'Converts the number to a compact representation (e.g., 1K, 1M, 1B).',
      notation: 'Sets the notation style for the number (e.g., scientific, subscript).',
      prefix: 'Adds a prefix to the formatted number string.',
      suffix: 'Adds a suffix to the formatted number string.',
      toNumber: 'Finalizes the chain and returns the formatted number as a string.',
      toObject: 'Returns the internal state of the number as an ObjectNumberType.',
    },
    ParseNumberParamsType: 'Configuration for input parsing.',
    fallback: "Value to return if parsing fails. Default is '--'.",
  },
};
