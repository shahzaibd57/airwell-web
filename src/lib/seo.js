export function pageMetadata(path, title, description, { noindex = false } = {}) {
  return {
    title,
    description,
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
    ...(!noindex ? { alternates: { canonical: path } } : {}),
    openGraph: {
      type: 'website',
      siteName: 'Airwell',
      title,
      description,
      url: path
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description
    }
  };
}
