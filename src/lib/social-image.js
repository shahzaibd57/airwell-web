import { ImageResponse } from 'next/og';

export const socialImageAlt = 'Airwell Cooling Services';
export const socialImageSize = { width: 1200, height: 630 };
export const socialImageContentType = 'image/png';

export function createSocialImage() {
  return new ImageResponse(
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 48,
      padding: 72,
      color: '#ffffff',
      background: 'linear-gradient(135deg, #071e36 0%, #0b344a 100%)',
      fontFamily: 'Arial, sans-serif'
    }}>
      <svg width="190" height="150" viewBox="0 0 64 48" fill="none" aria-hidden="true">
        <path d="M2 17C17 17 18 2 33 5c10 2 14 4 23-1-10 14-21 10-30 9S12 23 2 17Z" fill="#24d5e5"/>
        <path d="M2 26c15-1 17-14 31-12 9 2 14 4 23-2-10 15-20 11-31 10S12 31 2 26Z" fill="#00a8b0"/>
        <path d="M2 34c15-1 18-12 31-10 9 2 15 3 23-2-9 14-20 10-30 9S12 39 2 34Z" fill="#24d5e5"/>
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontSize: 78, fontWeight: 800, letterSpacing: -3 }}>Airwell</div>
        <div style={{ fontSize: 30, color: '#b9d5df' }}>Cooling Services</div>
        <div style={{ width: 120, height: 5, borderRadius: 3, background: '#24d5e5', marginTop: 8 }}/>
      </div>
    </div>,
    socialImageSize
  );
}
