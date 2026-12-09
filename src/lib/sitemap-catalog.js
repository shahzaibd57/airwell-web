// Leave room for static URLs and stay below the 50,000-URL sitemap limit.
export async function collectSitemapItems(type, list, maxItems = 24000) {
  const limit = 60;
  const items = [];
  for (let page = 1; items.length < maxItems; page++) {
    const result = await list(type, { page, limit });
    items.push(...result.items.slice(0, maxItems - items.length));
    if (result.items.length < limit || items.length >= result.total) break;
  }
  return items;
}
