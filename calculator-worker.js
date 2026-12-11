// Disk space calculator on its own address: the home page is disk-calculator.html.
// Only the calculator and the image files it may use (logo, page icons) are served here; nothing else from the site.
const PAGE = ['/', '/index.html', '/disk-calculator', '/disk-calculator.html'];
const FILES = ['/logo-mark.png', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png'];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (PAGE.includes(url.pathname)) {
      url.pathname = '/disk-calculator.html';
      return env.ASSETS.fetch(new Request(url.toString(), request));
    }
    if (FILES.includes(url.pathname)) return env.ASSETS.fetch(request);
    return new Response('Not found', { status: 404 });
  }
};
