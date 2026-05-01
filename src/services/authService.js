// uses modular firebase auth
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";

export async function signIn(email, password) {
  try {
    await signInWithEmailAndPassword(auth, email, password);
    return null;
  } catch (e) {
    return e.message;
  }
}

export async function register(email, password, displayName) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (cred.user) {
      await cred.user.updateProfile({ displayName });
    }
    return null;
  } catch (e) {
    return e.message;
  }
}

export function signOutUser() {
  return signOut(auth);
}

export function sendReset(email) {
  return sendPasswordResetEmail(auth, email);
}
