self.addEventListener('push', function(event) {
    if (event.data) {
        try {
            const data = event.data.json();
            const title = data.title || 'ShelfLife Notification';
            const options = {
                body: data.body,
                icon: data.icon || '/favicon.ico',
                badge: '/favicon.ico',
                data: {
                    url: data.url || '/'
                }
            };

            event.waitUntil(self.registration.showNotification(title, options));
        } catch (e) {
            // Fallback for non-JSON payloads
            const title = 'ShelfLife Notification';
            const options = {
                body: event.data.text(),
                icon: '/favicon.ico',
                badge: '/favicon.ico',
                data: { url: '/' }
            };
            event.waitUntil(self.registration.showNotification(title, options));
        }
    }
});

self.addEventListener('notificationclick', function(event) {
    event.notification.close();
    
    // Attempt to extract URL from the payload
    const urlToOpen = (event.notification.data && event.notification.data.url) ? event.notification.data.url : '/';
    
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(windowClients) {
            // Check if there is already a window/tab open with the target URL
            for (let i = 0; i < windowClients.length; i++) {
                const client = windowClients[i];
                if (client.url.includes(urlToOpen) && 'focus' in client) {
                    return client.focus();
                }
            }
            // If not, open a new window
            if (clients.openWindow) {
                return clients.openWindow(urlToOpen);
            }
        })
    );
});
