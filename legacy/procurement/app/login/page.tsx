import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { safeReturnPath } from "@/lib/auth/return-path";
export default async function Login(props: PageProps<"/login">) {
  const [{ user }, params] = await Promise.all([
    getAuthenticatedUser(),
    props.searchParams,
  ]);
  const next = safeReturnPath(params.next);
  if (user) redirect(next);
  return (
    <AuthForm
      mode="login"
      next={next}
      initialError={
        params.auth === "session_refresh"
          ? "Your session could not be verified. Please sign in again."
          : undefined
      }
    />
  );
}
