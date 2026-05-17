import { MainLayoutShell } from "./main-layout-shell";

export function AppShell({ children }: { children: React.ReactNode }) {
  return <MainLayoutShell>{children}</MainLayoutShell>;
}
