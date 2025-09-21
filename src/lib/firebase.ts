
// This file is no longer used for fetching textbook data but is kept for potential future use with other Firebase services.

import { initializeApp, getApp, getApps } from "firebase/app";
// import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBGgFP6DE3PaDETsldZDxNctAOUnnx7jr0",
  authDomain: "studio-1898514489-83d54.firebaseapp.com",
  projectId: "studio-1898514489-83d54",
  storageBucket: "studio-1898514489-83d54.firebasestorage.app",
  messagingSenderId: "414084786348",
  appId: "1:414084786348:web:8c67560da0174fe1e69709",
  databaseURL: "https://studio-1898514489-83d54-default-rtdb.firebaseio.com/"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
// const db = getDatabase(app);
const db = {}; // Placeholder

export { app, db };
