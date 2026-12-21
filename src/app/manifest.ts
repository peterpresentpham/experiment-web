import { MetadataRoute } from 'next';
import { APP_NAME } from 'src/configs/constance';

/** Lets the site be added to a home screen with its name, icon and colours. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: 'Free browser games, a Mermaid diagram editor, an OS scheduler and guides.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fbfaf8',
    theme_color: '#d9531e',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
    ],
  };
}
