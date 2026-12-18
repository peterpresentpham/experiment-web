import { ReactNode } from 'react';

type TProps = {
  children: ReactNode;
};

/**
 * The editor is presented as an app of its own, without the navigation of the rest of the site. Its
 * header holds the tools of the diagram, so it belongs to the view.
 */
export default function MermaidLayout({ children }: TProps) {
  return <main className="flex min-h-dvh flex-col">{children}</main>;
}
