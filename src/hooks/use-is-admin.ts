import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export function useIsAdmin() {
  const { session } = useAuth();
  return useQuery({
    queryKey: ["is-admin", session?.user.id],
    enabled: !!session?.user.id,
    queryFn: async () => {
      if (!session?.user.id) return false;
      const { data, error } = await (supabase as any).rpc("has_role", {
        _user_id: session.user.id,
        _role: "admin",
      });
      if (error) return false;
      return Boolean(data);
    },
  });
}
