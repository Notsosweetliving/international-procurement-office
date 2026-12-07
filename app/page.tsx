import WorkspaceLayout from "./(workspace)/layout";
import Dashboard from "./(workspace)/dashboard/page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <WorkspaceLayout>
      <Dashboard />
    </WorkspaceLayout>
  );
}
