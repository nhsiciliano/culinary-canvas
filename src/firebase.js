// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAqUSm_D2_WRY5DwnYc1Dckr6i72Xq9SAQ",
  authDomain: "culinary-canvas-app.firebaseapp.com",
  projectId: "culinary-canvas-app",
  storageBucket: "culinary-canvas-app.firebasestorage.app",
  messagingSenderId: "907434987497",
  appId: "1:907434987497:web:050413606e7c84a1ef0578"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export { app };