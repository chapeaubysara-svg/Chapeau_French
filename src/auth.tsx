import { createContext, useContext, type ReactNode } from "react";
import { ClerkProvider, SignIn, UserButton, useUser } from "@clerk/react";
import { arSA, enUS, frFR } from "@clerk/localizations";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useI18n } from "./i18n";
import { useStore, type Role } from "./store";

/**
 * Authentication layer.
 *
 * - With VITE_CLERK_PUBLISHABLE_KEY set: real sign-in through Clerk. The role comes from the user's
 *   Clerk *public metadata* (`{ "role": "admin" | "teacher" }`), which can only be changed from the
 *   Clerk dashboard or a server, never from the browser. Everyone else is a learner.
 * - Without a key: demo mode, where the sidebar role switch is available.
 *
 * Remember: hiding screens here is cosmetic. Server functions must verify the Clerk token and role.
 */

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;
export const clerkEnabled = Boolean(PUBLISHABLE_KEY);

interface AuthState {
  mode: "clerk" | "demo";
  ready: boolean;
  signedIn: boolean;
  role: Role;
  name?: string;
  email?: string;
}

const AuthContext = createContext<AuthState | null>(null);

export function useAccount(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAccount must be used inside AuthProvider");
  return ctx;
}

function DemoBridge({ children }: { children: ReactNode }) {
  const { state } = useStore();
  return <AuthContext.Provider value={{ mode: "demo", ready: true, signedIn: true, role: state.role }}>{children}</AuthContext.Provider>;
}

function roleFrom(value: unknown): Role {
  return value === "admin" || value === "teacher" ? value : "learner";
}

function ClerkBridge({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const value: AuthState = {
    mode: "clerk",
    ready: isLoaded,
    signedIn: Boolean(isSignedIn),
    role: roleFrom(user?.publicMetadata?.role),
    name: user?.fullName ?? undefined,
    email: user?.primaryEmailAddress?.emailAddress,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { lang } = useI18n();

  if (!PUBLISHABLE_KEY) return <DemoBridge>{children}</DemoBridge>;

  return (
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY}
      localization={lang === "ar" ? arSA : lang === "fr" ? frFR : enUS}
      routerPush={(to: string) => navigate(to)}
      routerReplace={(to: string) => navigate(to, { replace: true })}
      signInUrl="/sign-in"
      signInFallbackRedirectUrl="/app"
      afterSignOutUrl="/"
    >
      <ClerkBridge>{children}</ClerkBridge>
    </ClerkProvider>
  );
}

/** Wrap pages that need a signed-in user. In demo mode it lets everyone through. */
export function RequireSignIn({ children }: { children: ReactNode }) {
  const { ready, signedIn } = useAccount();
  const { t } = useI18n();
  if (!ready) return <p className="auth-loading" role="status">{t("auth.loading")}</p>;
  if (!signedIn) return <Navigate to="/sign-in" replace />;
  return <>{children}</>;
}

/** Avatar menu (profile, sign out) when signed in, or a sign-in link. Renders nothing in demo mode. */
export function AccountMenu() {
  const { mode, ready, signedIn } = useAccount();
  const { t } = useI18n();
  if (mode === "demo") return null;
  if (!ready) return null;
  if (!signedIn) return <Link to="/sign-in" className="btn btn-ghost btn-sm">{t("auth.signIn")}</Link>;
  return <UserButton />;
}

export function SignInPage() {
  const { mode } = useAccount();
  const { t } = useI18n();

  return (
    <main className="auth-page">
      <Link to="/" className="brand">
        <span className="brand-mark">A</span> Atelier Français
      </Link>
      {mode === "clerk" ? (
        <SignIn routing="path" path="/sign-in" />
      ) : (
        <div className="card stack" style={{ maxWidth: 440 }}>
          <h2 style={{ margin: 0 }}>{t("auth.signIn")}</h2>
          <p className="muted" style={{ margin: 0 }}>{t("auth.demoInfo")}</p>
          <Link to="/app" className="btn btn-primary">{t("cta.button")}</Link>
        </div>
      )}
    </main>
  );
}
