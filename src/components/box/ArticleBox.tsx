'use client';

import { MathJaxProps } from 'better-react-mathjax';
import dynamic from 'next/dynamic';
import { ComponentProps, Fragment } from 'react';
import { TDivProps } from 'src/types/global';
import { cn } from 'src/lib/utils';

const MathJax = dynamic(() => import('better-react-mathjax').then((mod) => mod.MathJax), {
  ssr: false,
});

type CommonProps = {
  isMath?: boolean;
  isFirst?: boolean;
  mathProp?: MathJaxProps;
};

// A formula does not wrap: one wider than the screen scrolls inside its own paragraph.
const MATH_CLASS = 'max-w-full max-sm:overflow-x-auto max-sm:overflow-y-hidden';

export function AppArticle({
  isMath = false,
  isFirst = false,
  mathProp,
  ...props
}: TDivProps & CommonProps) {
  return (
    <div
      {...props}
      className={cn(
        'leading-relaxed text-pretty',
        isMath && MATH_CLASS,
        isFirst ? 'my-4' : 'mb-4',
        props.className
      )}
    >
      <Fragment>
        {isMath ? <MathJax {...mathProp}>{props.children}</MathJax> : props.children}
      </Fragment>
    </div>
  );
}

export function ArticleUL({
  isFirst = false,
  ...props
}: Omit<ComponentProps<'ul'> & CommonProps, 'isMath' | 'mathProp'>) {
  return (
    <ul {...props} className={cn(`${isFirst ? 'my-4' : 'mb-4'}`, props.className)}>
      {props.children}
    </ul>
  );
}

export function ArticleLI({
  isMath = false,
  isFirst = false,
  mathProp,
  ...props
}: ComponentProps<'li'> & CommonProps) {
  return (
    <li
      {...props}
      className={cn('ml-4', isMath && MATH_CLASS, isFirst ? 'my-2' : 'mb-2', props.className)}
    >
      <Fragment>
        {isMath ? <MathJax {...mathProp}>{props.children}</MathJax> : props.children}
      </Fragment>
    </li>
  );
}
