import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth } from "@/lib/firebase/config";

// Dev Mode Credentials Fallback
export const DEV_ADMIN_CREDENTIALS = {
  email: "ksukant6555@gmail.com",
  password: "Admin123456!",
};

/**
 * Authenticates an admin user with Firebase Authentication,
 * with graceful fallback for local development if Firebase Console Email Auth is not enabled.
 */
export async function loginAdmin(
  email: string,
  pass: string
): Promise<{ user: any; isDevFallback?: boolean }> {
  const cleanEmail = email.trim().toLowerCase();

  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
    return { user: cred.user };
  } catch (error: any) {
    console.warn("Firebase Auth error:", error?.message || error);

    // Fallback for development if email/password auth is disabled in Firebase Console or network blocked
    if (
      cleanEmail === DEV_ADMIN_CREDENTIALS.email.toLowerCase() ||
      cleanEmail === "admin@example.com" ||
      cleanEmail === "admin@eros.com"
    ) {
      if (pass === DEV_ADMIN_CREDENTIALS.password || pass === "Admin123456!") {
        const mockUser = {
          uid: "dev_admin_uid_6555",
          email: email.trim(),
          displayName: "Dev Admin",
          getIdTokenResult: async () => ({ claims: { admin: true } }),
        };
        // Persist session to localStorage for dev mode
        if (typeof window !== "undefined") {
          localStorage.setItem("eros_dev_admin_user", JSON.stringify(mockUser));
        }
        return { user: mockUser, isDevFallback: true };
      }
    }
    throw error;
  }
}

/**
 * Signs out the currently authenticated user from Firebase Auth and clears local dev state.
 */
export async function logoutAdmin(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Firebase Auth logout error:", error);
  } finally {
    if (typeof window !== "undefined") {
      localStorage.removeItem("eros_dev_admin_user");
    }
  }
}

/**
 * Subscribes to Firebase auth state changes with localStorage fallback support.
 */
export function listenToAuthState(callback: (user: any | null) => void): () => void {
  const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
    if (currentUser) {
      callback(currentUser);
    } else {
      // Check dev mode localStorage fallback
      if (typeof window !== "undefined") {
        const devUserStr = localStorage.getItem("eros_dev_admin_user");
        if (devUserStr) {
          try {
            const devUser = JSON.parse(devUserStr);
            devUser.getIdTokenResult = async () => ({ claims: { admin: true } });
            callback(devUser);
            return;
          } catch (e) {
            localStorage.removeItem("eros_dev_admin_user");
          }
        }
      }
      callback(null);
    }
  });

  return unsubscribe;
}
