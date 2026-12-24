import Image from 'next/image';
import Link from 'src/components/AppLink';
import { TNavItem } from 'src/configs/navigation';
import { commonMessages } from 'src/i18n/messages/common';
import { getMessages } from 'src/i18n/server';
import GameRecord from './GameRecord';

/** Size of the pictures in `public/previews/`. */
const PREVIEW = { width: 640, height: 400 };

/** A game or tool, with a picture of it in the current theme. */
export default async function ExperimentCard({ item }: { item: TNavItem }) {
  const { nav } = await getMessages(commonMessages);
  const text = nav[item.id];
  const Icon = item.icon;
  const image = {
    ...PREVIEW,
    alt: '',
    sizes: '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw',
  };

  return (
    <Link
      href={item.href}
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition-all outline-none hover:border-primary/40 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <div className="overflow-hidden border-b bg-muted">
        {/* The hidden one of the two is never downloaded, because both load lazily. */}
        <Image
          {...image}
          src={`/previews/${item.id}-light.webp`}
          className="w-full transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none dark:hidden"
        />
        <Image
          {...image}
          src={`/previews/${item.id}-dark.webp`}
          className="hidden w-full transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none dark:block"
        />
      </div>
      <div className="flex flex-col gap-1.5 p-4">
        <div className="flex items-center gap-2">
          <Icon className="size-5 text-primary" aria-hidden />
          <h3 className="flex-1 font-semibold">{text.title}</h3>
          <GameRecord id={item.id} />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{text.description}</p>
      </div>
    </Link>
  );
}
