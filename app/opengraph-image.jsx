import { ImageResponse } from 'next/og';
import { site } from '@/lib/site';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'CodeVanta Labs — Software, AI & Digital Growth';

// TODO: Replace this generated preview with the designed Open Graph image.
// If switching to app/opengraph-image.png, update the image path in app/layout.jsx.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 96,
        background: '#000000',
        color: '#f8fafc',
      }}>
        <div style={{ fontSize: 86, fontWeight: 700 }}>{site.name}</div>
        <div style={{ marginTop: 24, fontSize: 40, color: '#67e8f9' }}>Software, AI &amp; Digital Growth</div>
      </div>
    ),
    size,
  );
}
