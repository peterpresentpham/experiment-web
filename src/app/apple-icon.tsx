import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/** The icon of `icon.svg` for iPhone and iPad home screens, which round the corners themselves. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#d9531e',
      }}
    >
      <div style={{ width: 68, height: 68, borderRadius: 34, background: '#fff' }} />
    </div>,
    size
  );
}
