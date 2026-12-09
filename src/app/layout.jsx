import './globals.css';
import './home.css';
import localFont from 'next/font/local';
import favicon from './airwell-favicon-hd.png';

// Local files avoid external font requests and work without a Google connection.
const bodyFont = localFont({
  src: '../../public/fonts/inter-latin-variable.woff2',
  variable: '--font-body',
  weight: '400 800',
  display: 'swap'
});
const headingFont = localFont({
  src: '../../public/fonts/manrope-latin-variable.woff2',
  variable: '--font-heading',
  weight: '400 800',
  display: 'swap'
});
export const metadata = {
  title: { default: 'Airwell Cooling Services | AC Care & Spare Parts', template: '%s | Airwell' },
  description: 'Request AC repair, installation, maintenance and shop cooling-system spare parts.',
  metadataBase: new URL(process.env.APP_URL || 'http://localhost:3000'),
  icons: { icon: favicon.src }
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }) {
  // Let Next.js disable smooth scrolling during page changes, but keep it for anchors.
  return <html lang="en" className={`${bodyFont.variable} ${headingFont.variable}`} data-scroll-behavior="smooth"><body>{children}</body></html>;
}
