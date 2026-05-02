import type { ReactNode } from "react";
import { MinimalHeader } from "@/app/components/minimal-header";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <MinimalHeader />
      {children}
    </>
  );
}
