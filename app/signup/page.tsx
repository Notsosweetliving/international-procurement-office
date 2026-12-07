import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { safeReturnPath } from "@/lib/auth/return-path";
export default async function Signup(props: PageProps<"/signup">) {
  const next = safeReturnPath((await props.searchParams).next);
  const { user } = await getAuthenticatedUser();
  if (user) redirect(next === "/dashboard" ? "/onboarding" : next);
  return (
    <AuthForm
      mode="signup"
      next={next}
      betaInviteRequired={process.env.BETA_ACCESS_MODE === "true"}
    />
  );
}
