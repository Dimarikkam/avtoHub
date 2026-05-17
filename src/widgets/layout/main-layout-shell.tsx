"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/lib/utils";
import { PageTransition } from "@/shared/ui/page-transition";
import { Header } from "./header";
import { BottomNav } from "./bottom-nav";

const Sidebar = dynamic(() => import("./sidebar").then((m) => ({ default: m.Sidebar })), {
  ssr: false,
  loading: () => null,
});

export function MainLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isServiceDetail =
    pathname.startsWith("/services/") &&
    pathname !== "/services" &&
    !pathname.endsWith("/book");
  const isBooking = pathname.endsWith("/book");
  const isCartFlow = pathname === "/cart" || pathname === "/checkout";
  const isPartDetail = pathname.startsWith("/parts/");

  const isFullBleed = isHome || isServiceDetail;
  const showBottomNav =
    !isServiceDetail && !isBooking && !isCartFlow && !isPartDetail;
  const needsBottomPadding = showBottomNav || isPartDetail || isCartFlow;

  return (
    <div className="flex min-h-[100dvh] w-full overflow-x-hidden bg-[#F2F2F7]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {!isHome && !isServiceDetail && <Header compact={!showBottomNav} />}
        <main
          className={cn(
            "flex-1 w-full min-w-0 overflow-x-hidden",
            needsBottomPadding &&
              !isCartFlow &&
              "pb-[calc(62px+env(safe-area-inset-bottom,0px))] lg:pb-0",
            isCartFlow && "pb-[calc(72px+env(safe-area-inset-bottom,0px))] lg:pb-6"
          )}
        >
          {isFullBleed ? (
            <PageTransition className="w-full">{children}</PageTransition>
          ) : (
            <div className="mobile-container mobile-page py-4 lg:py-6">
              <PageTransition>{children}</PageTransition>
            </div>
          )}
        </main>
        {showBottomNav && <BottomNav />}
      </div>
    </div>
  );
}
