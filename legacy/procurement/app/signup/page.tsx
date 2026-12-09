import { redirect } from "next/navigation";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { safeReturnPath } from "@/lib/auth/return-path";
import { demoMode } from "@/lib/opportunities/demo";
export default async function Signup(props: PageProps<"/signup">) {
  const next = safeReturnPath((await props.searchParams).next);
  const { user } = await getAuthenticatedUser();
  if (user) redirect(next === "/dashboard" ? "/onboarding" : next);
  if (demoMode()) return <main className="auth-page"><div className="auth-card"><h1>Account creation is temporarily paused</h1><p>Browse the demonstration procurement workspace without an account. Registration will reopen after production authentication settings are verified.</p><Link href="/opportunities">Explore sample opportunities →</Link></div></main>;
  return (
    <AuthForm
      mode="signup"
      next={next}
    />
  );
}
