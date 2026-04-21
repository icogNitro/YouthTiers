import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyBGJDGe_-W5eBsBTs6Cxuz1Brf1ADh8tqY",
  authDomain: "lafriends-tiers.firebaseapp.com",
  projectId: "lafriends-tiers",
  storageBucket: "lafriends-tiers.firebasestorage.app",
  messagingSenderId: "956323854518",
  appId: "1:956323854518:web:0589fe6fdfc8c29f914e17",
  measurementId: "G-8JHM5WEHJC"
};

const app = initializeApp(firebaseConfig);

isSupported().then((supported) => {
  if (supported) {
    getAnalytics(app);
  }
});

window.firebaseApp = app;
