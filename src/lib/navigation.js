export function isCurrentPage(href, currentUrl) {
  if (typeof href !== 'string') return false;
  const current = new URL(currentUrl);
  const destination = new URL(href, current);
  // Anchors should still scroll to their target; query changes still update filters.
  return !destination.hash && destination.origin === current.origin &&
    destination.pathname === current.pathname && destination.search === current.search;
}
