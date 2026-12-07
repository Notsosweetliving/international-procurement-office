import { AppShell } from "@/components/app-shell";
import { SupabaseSetup } from "@/components/supabase-setup";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { getCompanyProfile } from "@/lib/repositories/company";
import { serverLog } from "@/lib/monitoring/logger";
export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { client, user } = await getAuthenticatedUser();
  if (!client) return <SupabaseSetup />;
  const profile = user ? await getCompanyProfile(client, user.id).catch((error) => {
    serverLog("warn", "workspace_profile_load_failed", {
      error: error instanceof Error ? error.message : "Unknown profile error",
    });
    return null;
  }) : null;
  return (
    <AppShell profile={profile} email={user?.email} authenticated={Boolean(user)}>
      {children}
    </AppShell>
  );
}
