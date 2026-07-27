importScripts("https://www.gstatic.com/firebasejs/11.4.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.4.0/firebase-messaging-compat.js");

const firebaseConfig = {
  apiKey: `CHANGE_ME`,
  authDomain: `CHANGE_ME`,
  projectId: `CHANGE_ME`,
  storageBucket: `CHANGE_ME`,
  messagingSenderId: `CHANGE_ME`,
  appId: `CHANGE_ME`,
  measurementId: `CHANGE_ME`,
};

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("[알체라 Firescout 3.0] | 실내화재 알림 Background 수신", { payload });

  const notification = payload.notification;
  const notificationTitle = `${notification.title}`;
  const notificationOptions = {
    ...notification,
    icon: "/firescout_favicon.svg",
    data: { eventId: payload.data?.eventId },
    actions: [
      { title: "이벤트 보기", action: "focus" },
      { title: "알림 닫기", action: "close" },
    ],
  };
  // self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener("install", function (e) {
  console.log("[알체라 Firescout 3.0] | FCM ServiceWorker install..");
  e.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", function (e) {
  e.waitUntil(self.clients.claim());
  console.log("[알체라 Firescout 3.0] | FCM ServiceWorker activate..");
});

self.addEventListener("push", function (e) {
  if (!e.data.json()) return;
  const payload = e.data.json();
  console.log("[알체라 Firescout 3.0] | 실내화재 알림 수신", { payload });
  const notification = payload.notification;
  const notificationTitle = notification.title;
  const notificationOptions = {
    ...notification,
    icon: "/firescout_favicon.svg",
    data: { eventId: payload.data?.eventId },
    actions: [
      { title: "이벤트 보기", action: "focus" },
      { title: "알림 닫기", action: "close" },
    ],
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener("notificationclick", function (event) {
  const eventId = event.notification.data?.eventId;
  const navigatePathname = `/log/event${eventId ? `/${eventId}` : ""}`;
  console.log("[알체라 Firescout 3.0] | 실내화재 알림 클릭", { eventId: navigatePathname });
  event.notification.close();

  if (event.action === "close") {
    return;
  }

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clients) {
      const targetClient = clients.find(function (client) {
        const url = new URL(client.url);
        return url.pathname.indexOf("/log/event") > -1 || url.pathname.indexOf("/camera") > -1;
      });
      if (targetClient) {
        targetClient.focus().then(() => {
          targetClient.postMessage({ navigatePathname });
        });
      } else {
        self.clients.openWindow(navigatePathname);
      }
    }),
  );
});
