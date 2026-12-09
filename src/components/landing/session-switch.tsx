"use client";

import type { ReactNode } from "react";
import { authClient } from "@/lib/auth-client";

/**
 * The landing is the same page for everyone; only the call to action changes when there is a session
 * ("Ir a mi panel"). Resolved in the browser on purpose: asking the server would query the database on every
 * visit to the busiest route, and the PWA already opens straight into /app. Until the answer arrives (and for
 * visitors, who have no session cookie) the guest version shows.
 */
export function SessionSwitch({ guest, member }: { guest: ReactNode; member: ReactNode }) {
  const { data } = authClient.useSession();
  return <>{data?.user ? member : guest}</>;
}
