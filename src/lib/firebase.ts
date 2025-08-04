
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "hubs-booking",
  appId: "1:411635184756:web:4f76a843b2f75bfa414d21",
  storageBucket: "hubs-booking.firebasestorage.app",
  apiKey: "AIzaSyCp5ecRh71WCIPC8TDQtyU1SJ6PNGuElbc",
  authDomain: "hubs-booking.firebaseapp.com",
  messagingSenderId: "411635184756",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
