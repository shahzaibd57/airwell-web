export default function robots() {
  const url = process.env.APP_URL || 'http://localhost:3000';
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', '/checkout', '/cart', '/order-success/']
    },
    sitemap: `${url.replace(/\/$/, '')}/sitemap.xml`
  };
}
