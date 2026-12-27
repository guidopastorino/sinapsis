import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export async function signOut(destination: "/" | "/login" = "/login") {
  const { error } = await authClient.signOut();
  if (error) {
    toast.error("No pudimos cerrar la sesión. Inténtalo de nuevo.");
    return;
  }
  // A full load drops everything cached from this account.
  window.location.assign(destination);
}
