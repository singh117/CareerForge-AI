
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "fresherai-156c7.firebaseapp.com",
  projectId: "fresherai-156c7",
  storageBucket: "fresherai-156c7.firebasestorage.app",
  messagingSenderId: "774809814844"
};


const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const provider = new GoogleAuthProvider()

export {auth , provider}