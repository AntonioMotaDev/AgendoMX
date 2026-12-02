"use client";

import type { MouseEvent } from "react";
import { useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Optimistic "where am I going" for navigation links. The panel renders on the server, so a
 * link takes a moment to take effect; marking the tapped link as current right away tells
 * the person the tap registered (and stops repeated taps). It clears itself as soon as the
 * route actually changes.
 */
export function usePendingNav() {
  const pathname = usePathname();
  const [state, setState] = useState<{ pathname: string; pending: string | null }>({ pathname, pending: null });
  // Derived-state reset during render (React-approved): a new route means the tap has landed.
  if (state.pathname !== pathname) setState({ pathname, pending: null });
  const pending = state.pathname === pathname ? state.pending : null;

  return {
    /** The route the app is heading to, or the current one when idle. */
    effectivePath: pending ?? pathname,
    pending,
    /** Pass to a Link's `onClick`. Ignores new-tab and modified clicks. */
    onNavigate: (href: string) => (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      setState({ pathname, pending: href });
    },
  };
}
