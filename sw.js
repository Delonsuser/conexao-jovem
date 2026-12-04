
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

  const scopeUrl = new URL(self.registration.scope);
  const iconUrl = new URL("./icons/icon-192.png", scopeUrl).href;

  const title = data.title || "Conexão Jovem";

  const options = {
    body: data.body || "Você tem uma nova programação.",
    icon: iconUrl,
    badge: iconUrl,
    tag: data.tag || "conexao-jovem-aviso",
    renotify: false,
    data: {
      url: data.url || scopeUrl.href
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();

  const scopeUrl = new URL(self.registration.scope);
  const rawUrl = event.notification.data?.url;

  let target = scopeUrl.href;

  if (rawUrl && rawUrl !== "/") {
    try {
      const candidate = new URL(rawUrl, scopeUrl);

      if (
        candidate.origin === scopeUrl.origin &&
        candidate.pathname.startsWith(scopeUrl.pathname)
      ) {
        target = candidate.href;
      }
    } catch {
      target = scopeUrl.href;
    }
  }

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    });

    for (const client of windows) {
      if ("focus" in client) {
        await client.focus();

        if ("navigate" in client) {
          await client.navigate(target);
        }

        return;
      }
    }

    if (self.clients.openWindow) {
      await self.clients.openWindow(target);
    }
  })());
});
