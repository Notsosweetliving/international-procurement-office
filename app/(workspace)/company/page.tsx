import { CompanyProfileForm } from "@/components/company-profile-form";
import Link from "next/link";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export default async function Company() {
  const { user } = await getAuthenticatedUser();
  if (!user) redirect("/login?next=%2Fcompany");
  return (
    <div className="page">
      <div className="company-settings-access">
        <Link href="/settings">Account settings →</Link>
      </div>
      <CompanyProfileForm />
    </div>
  );
}
