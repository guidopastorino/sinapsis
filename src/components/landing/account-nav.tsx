"use client";

import { LogOutIcon } from "lucide-react";
import Link from "next/link";
import { signOut } from "@/components/dashboard/sign-out";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

/**
 * The page is static, so it always starts with the links for visitors and
 * switches to the account once the browser knows there is a session.
 */
export function AccountNav() {
  const { data: session } = authClient.useSession();

  if (session) {
    return (
      <>
        <Button asChild variant="ghost" className="min-w-0 shrink">
          <Link href="/dashboard">
            <span className="truncate">{session.user.name}</span>
          </Link>
        </Button>
        <Button variant="outline" onClick={() => signOut("/")}>
          <LogOutIcon className="sm:hidden" />
          <span className="max-sm:sr-only">Cerrar sesión</span>
        </Button>
      </>
    );
  }

  return (
    <>
      <Button asChild variant="ghost">
        <Link href="/login">Iniciar sesión</Link>
      </Button>
      <Button asChild className="max-sm:hidden">
        <Link href="/sign-up">Crear cuenta</Link>
      </Button>
    </>
  );
}
