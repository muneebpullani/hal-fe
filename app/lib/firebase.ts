import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, type User as FirebaseUser } from 'firebase/auth';

// Firebase configuration for hal-ai-30790 project
const firebaseConfig = {
  apiKey: "AIzaSyD7u_6TWovErLpT3VABAKxsnumHDOQFRFo",
  authDomain: "hal-ai-30790.firebaseapp.com",
  projectId: "hal-ai-30790",
  storageBucket: "hal-ai-30790.firebasestorage.app",
  messagingSenderId: "304585171966",
  appId: "1:304585171966:web:d76e99af6786c81bce16af"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Configure Google provider
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const signInWithGoogle = async (): Promise<FirebaseUser> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Google sign-in error:', error);
    throw error;
  }
};

export default app;
