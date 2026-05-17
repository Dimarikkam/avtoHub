"use client";

import { Button } from "./button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "./sheet";
import { triggerHaptic } from "@/shared/lib/haptics";

export interface FilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  onReset?: () => void;
  children: React.ReactNode;
}

export function FilterSheet({
  open,
  onOpenChange,
  title = "Фильтры",
  onReset,
  children,
}: FilterSheetProps) {
  const handleApply = () => {
    triggerHaptic("light");
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent scrollable={false} className="flex flex-col">
        <SheetTitle className="mb-1 text-left text-lg font-semibold">{title}</SheetTitle>
        {onReset && (
          <div className="mb-3 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                triggerHaptic("selection");
                onReset();
              }}
            >
              Сбросить всё
            </Button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto">{children}</div>
        <div className="sticky bottom-0 -mx-4 border-t border-black/[0.06] bg-white px-4 pt-3 pb-2 safe-bottom">
          <Button className="w-full" size="lg" onClick={handleApply}>
            Показать результаты
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
