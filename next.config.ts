/** @type {import('next').NextConfig} */
const nextConfig = {
  // Automatically Copying Traced Files
  output: 'standalone',
  // The dev log route reads `ml-data/`, which would otherwise be traced into the server build.
  outputFileTracingExcludes: { '/*': ['./ml-data/**/*'] },
  reactStrictMode: true,
  images: {
    deviceSizes: [520, 640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    dangerouslyAllowSVG: true,
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
  async headers() {
    // Cross-origin isolation (SharedArrayBuffer) lets the caro hell engine search on several
    // threads. Site-wide, because a client-side navigation keeps the first page's headers.
    // `credentialless` still loads third-party scripts such as GTM, just without cookies.
    const isolation = {
      source: '/:path*',
      headers: [
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        { key: 'Cross-Origin-Embedder-Policy', value: 'credentialless' },
      ],
    };
    // Pictures and sounds, which keep their names when they change: shown from the cache for a day,
    // then for a week more while a newer one is looked up. Not the engines: their files must be of
    // the same build, so each is checked with the server.
    const media = {
      source: '/:folder(pikachu-magic|pikachu-mythical|pikachu-vietnamese-food|sounds)/:file*',
      headers: [
        { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
      ],
    };
    if (process.env.NEXT_PUBLIC_ENV === 'development') {
      return [
        isolation,
        {
          source: '/_next/static/:path*',
          headers: [
            {
              key: 'Cache-Control',
              value: 'no-store, max-age=0, must-revalidate',
            },
          ],
        },
      ];
    }
    return [isolation, media];
  },
};

export default nextConfig;
