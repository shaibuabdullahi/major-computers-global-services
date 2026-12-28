
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "../lib/supabase";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verify that the signed-in account has administrator privileges.
  async function verifyAdmin(session) {
    if (!session?.user) {
      setAdmin(null);
      return false;
    }

    const { data, error } = await supabase.rpc(
      "is_current_user_admin"
    );

    if (error || data !== true) {
      setAdmin(null);
      return false;
    }

    setAdmin(session.user);
    return true;
  }

  useEffect(() => {
    let mounted = true;

    // Restore and verify an existing login session.
    async function initializeAuth() {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error("Session error:", error.message);
      }

      if (mounted) {
        await verifyAdmin(data?.session);
        if (mounted) setLoading(false);
      }
    }

    initializeAuth();

    // Listen for login and logout events.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      Promise.resolve().then(async () => {
        if (!mounted) return;

        await verifyAdmin(session);

        if (mounted) setLoading(false);
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Sign in with email and password, then verify admin privileges.
  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error: error.message };
    }

    const isAdmin = await verifyAdmin(data.session);

    if (!isAdmin) {
      await supabase.auth.signOut();

      return {
        error: "This account does not have administrator access.",
      };
    }

    return { error: null };
  }

  // Sign out the current administrator.
  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (!error) {
      setAdmin(null);
    }

    return { error: error?.message || null };
  }

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        isAdmin: Boolean(admin),
        signIn,
        signOut,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

// Custom hook for accessing administrator authentication.
export function useAdminAuth() {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error(
      "useAdminAuth must be used inside AdminAuthProvider."
    );
  }

  return context;
}
