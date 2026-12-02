self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Best effort on Android Chrome (installed app): the browser decides when this runs, roughly once a day.
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'daily-news') return;
  e.waitUntil((async () => {
    const today = new Date().toLocaleDateString('sv');
    const existing = await self.registration.getNotifications({ tag: 'daily-' + today });
    if (existing.length) return;
    const r = await fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent('https://feeds.bbci.co.uk/news/world/rss.xml'));
    const j = await r.json();
    const i = j.items && j.items[0];
    if (!i) return;
    await self.registration.showNotification('📰 Daily: BBC: ' + i.title, {
      body: (i.description || '').replace(/<[^>]*>/g, '').slice(0, 160),
      tag: 'daily-' + today, data: { url: i.link }, icon: 'icon.svg'
    });
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = e.notification.data && e.notification.data.url;
  if (url) e.waitUntil(self.clients.openWindow(url));
});
