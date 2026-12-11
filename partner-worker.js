// Partner portal on its own address: the home page is customer.html, and the staff app is not served here.
// Everything else (catalog.js, product pictures, icons) comes from the same files as the staff site.
const PORTAL = ['/', '/index.html', '/customer', '/customer.html'];
const HIDDEN = /^\/(\.git|\.assetsignore|wrangler\.|partner-worker\.js|firestore\.rules|README\.md|sw\.js|manifest\.webmanifest)/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (PORTAL.includes(url.pathname)) {
      url.pathname = '/customer.html';
      return env.ASSETS.fetch(new Request(url.toString(), request));
    }
    if (HIDDEN.test(url.pathname)) return new Response('Not found', { status: 404 });
    return env.ASSETS.fetch(request);
  }
};
