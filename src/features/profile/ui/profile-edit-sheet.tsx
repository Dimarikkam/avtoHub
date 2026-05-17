"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";
import { profileEditSchema, type ProfileEditInput } from "@/lib/validations/profile";
import { useAuthStore } from "@/store/auth-store";
import type { User } from "@/types";

interface ProfileEditSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User;
}

export function ProfileEditSheet({ open, onOpenChange, user }: ProfileEditSheetProps) {
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileEditInput>({
    resolver: zodResolver(profileEditSchema),
    defaultValues: {
      full_name: user.full_name ?? "",
      email: user.email,
      phone: user.phone ?? "",
    },
  });

  const onSubmit = async (data: ProfileEditInput) => {
    await new Promise((r) => setTimeout(r, 400));
    updateProfile(data);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Личные данные</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 px-4 pb-8">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Имя и фамилия</label>
            <Input {...register("full_name")} error={!!errors.full_name} />
            {errors.full_name && (
              <p className="text-xs text-destructive mt-1">{errors.full_name.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Email</label>
            <Input type="email" {...register("email")} error={!!errors.email} />
            {errors.email && (
              <p className="text-xs text-destructive mt-1">{errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Телефон</label>
            <Input type="tel" {...register("phone")} error={!!errors.phone} />
            {errors.phone && (
              <p className="text-xs text-destructive mt-1">{errors.phone.message}</p>
            )}
          </div>
          <Button type="submit" className="w-full mt-2" disabled={isSubmitting}>
            {isSubmitting ? "Сохранение..." : "Сохранить"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
