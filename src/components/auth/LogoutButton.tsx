
"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth/authStore";
import { useAuthStore as usePainelAuthStore } from "@/store/painel/authStore";
import { supabase } from "@/services/supabaseClient";

export default function LogoutButton() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);
  const encerrarSessaoPainel = usePainelAuthStore((state) => state.encerrarSessao);

  async function handleLogout() {
    try {
      await supabase?.auth.signOut({ scope: "local" });
    } finally {
      logout();
      encerrarSessaoPainel();
      queryClient.clear();

      document.cookie =
        "kallos-auth=; Path=/; Max-Age=0; SameSite=Lax";

      document.cookie =
        "kallos-token=; Path=/; Max-Age=0; SameSite=Lax";

      document.cookie =
        "kallos-perfil=; Path=/; Max-Age=0; SameSite=Lax";

      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-lg bg-[#28382c] px-5 py-3 font-semibold text-white transition hover:bg-[#486b4f]"
    >
      Sair da conta
    </button>
  );
}
