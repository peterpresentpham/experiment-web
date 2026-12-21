'use client';

import Link from 'next/link';
import { ComponentProps, useState } from 'react';

type TProps = ComponentProps<typeof Link>;

/**
 * A link that downloads the next page once the pointer or a finger is on it, not as soon as it is
 * on screen: the menu and the home page link to every page of the site, so opening one page would
 * otherwise download all the others. A `prefetch` given by the caller wins.
 */
export default function AppLink({ prefetch, onMouseEnter, onTouchStart, ...props }: TProps) {
  const [isWanted, setIsWanted] = useState(false);

  return (
    <Link
      {...props}
      // `null` is the default prefetching of Next.js; `false` waits.
      prefetch={prefetch !== undefined ? prefetch : isWanted ? null : false}
      onMouseEnter={(event) => {
        setIsWanted(true);
        onMouseEnter?.(event);
      }}
      onTouchStart={(event) => {
        setIsWanted(true);
        onTouchStart?.(event);
      }}
    />
  );
}
