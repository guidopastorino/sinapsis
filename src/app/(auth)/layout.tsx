import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { getSession } from "@/server/workspace";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <header className="flex items-center justify-between px-5 py-4">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="mx-auto w-full max-w-sm flex-1 px-5 pt-[8vh] pb-16">
        {children}
      </main>
    </>
  );
}

async function RedirectIfSignedIn() {
  if (await getSession()) redirect("/dashboard");
  return null;
}
