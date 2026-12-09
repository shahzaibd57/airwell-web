import Link from './SiteLink';

export default function Logo({ settings = { brand: 'Airwell', tagline: 'Cooling Services' } }) {
  return <Link className="logo" href="/" title={`${settings.brand} home`}>
    <svg viewBox="0 0 58 38" width="55" height="38" aria-hidden="true">
      <path d="M2 17C17 17 18 2 33 5c10 2 14 4 23-1-10 14-21 10-30 9S12 23 2 17Z" fill="#36c9f4"/>
      <path d="M2 26c15-1 17-14 31-12 9 2 14 4 23-2-10 15-20 11-31 10S12 31 2 26Z" fill="#008cce"/>
      <path d="M2 34c15-1 18-12 31-10 9 2 15 3 23-2-9 14-20 10-30 9S12 39 2 34Z" fill="#006db7"/>
    </svg>
    <span>
      <strong>{settings.brand}</strong>{' '}
      <small>{settings.tagline}</small>
    </span>
  </Link>;
}
