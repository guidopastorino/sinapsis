"use client";

import {
  BookOpenTextIcon,
  BotIcon,
  ChevronsUpDownIcon,
  CreditCardIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MessagesSquareIcon,
  SettingsIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "./sign-out";

const SECTIONS = [
  { href: "/dashboard", label: "Resumen", icon: LayoutDashboardIcon },
  { href: "/dashboard/agent", label: "Agente", icon: BotIcon },
  {
    href: "/dashboard/knowledge",
    label: "Conocimiento",
    icon: BookOpenTextIcon,
  },
  {
    href: "/dashboard/conversations",
    label: "Conversaciones",
    icon: MessagesSquareIcon,
  },
  { href: "/dashboard/plan", label: "Plan", icon: CreditCardIcon },
  { href: "/dashboard/settings", label: "Empresa", icon: SettingsIcon },
] as const;

type ShellProps = {
  organizationName: string;
  userName: string;
  userEmail: string;
  children: ReactNode;
};

export function DashboardShell({
  organizationName,
  userName,
  userEmail,
  children,
}: ShellProps) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="flex flex-col border-b bg-card md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:border-r md:border-b-0">
        <div className="flex items-center gap-1 px-4 py-3 md:py-4">
          <Logo href="/dashboard" className="mr-auto" />
          <ThemeToggle />
        </div>
        <nav aria-label="Secciones" className="md:flex-1">
          <ul className="flex gap-1 overflow-x-auto px-3 pb-2 md:flex-col md:pt-2">
            {SECTIONS.map(({ href, label, icon: Icon }) => {
              const isActive =
                href === "/dashboard"
                  ? pathname === href
                  : pathname.startsWith(href);
              return (
                <li key={href} className="shrink-0">
                  <Link
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-muted-foreground text-sm outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground"
                  >
                    <Icon className="size-4" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="border-t p-3 max-md:hidden">
          <AccountMenu {...{ organizationName, userName, userEmail }} />
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-5xl px-5 py-8 md:px-8">
          {children}
        </div>
      </main>
      <div className="border-t p-3 md:hidden">
        <AccountMenu {...{ organizationName, userName, userEmail }} />
      </div>
    </div>
  );
}

function AccountMenu({
  organizationName,
  userName,
  userEmail,
}: Omit<ShellProps, "children">) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-auto w-full justify-between py-1.5 text-left"
        >
          <span className="min-w-0">
            <span className="block truncate">{organizationName}</span>
            <span className="block truncate font-normal text-muted-foreground text-xs">
              {userName}
            </span>
          </span>
          <ChevronsUpDownIcon className="text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel className="truncate font-normal">
          {userEmail}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut}>
          <LogOutIcon /> Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
