import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { Onboarding } from "@/components/dashboard/onboarding";
import { DashboardShell } from "@/components/dashboard/shell";
import { Spinner } from "@/components/ui/spinner";
import { getSession, getWorkspace } from "@/server/workspace";

export const metadata: Metadata = { title: "Panel" };

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <Suspense
      fallback={
        <div className="grid flex-1 place-items-center">
          <Spinner className="size-5" />
        </div>
      }
    >
      <Gate>{children}</Gate>
    </Suspense>
  );
}

/** Lets in only signed-in users, who must create their company first. */
async function Gate({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const workspace = await getWorkspace();
  if (!workspace) return <Onboarding />;

  return (
    <DashboardShell
      organizationName={workspace.name}
      userName={session.user.name}
      userEmail={session.user.email}
    >
      {children}
    </DashboardShell>
  );
}
