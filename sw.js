
const APP_SCOPE = new URL("/conexao-jovem/", self.location.origin);
const APP_ICON = new URL("icons/icon-192.png", APP_SCOPE).href;

self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", event => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {
      body: event.data
        ? event.data.text()
        : "Você tem uma nova programação."
    };
  }

  const title = data.title || "Conexão Jovem";

  const options = {
    body: data.body || "Você tem uma nova programação.",
    icon: APP_ICON,
    badge: APP_ICON,
    tag: data.tag || "conexao-jovem-aviso",
    renotify: false,
    data: {
      url: data.url || APP_SCOPE.href
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();

  let target = APP_SCOPE.href;
  const rawUrl = event.notification.data?.url;

  if (rawUrl && rawUrl !== "/") {
    try {
      const candidate = new URL(rawUrl, APP_SCOPE);

      const isInsideApp =
        candidate.origin === APP_SCOPE.origin &&
        candidate.pathname.startsWith(APP_SCOPE.pathname);

      if (isInsideApp) {
        target = candidate.href;
      }
    } catch {
      target = APP_SCOPE.href;
    }
  }

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    });

    for (const client of windows) {
      if ("focus" in client) {
        if ("navigate" in client) {
          await client.navigate(target);
        }

        await client.focus();
        return;
      }
    }

    if (self.clients.openWindow) {
      await self.clients.openWindow(target);
    }
  })());
});
