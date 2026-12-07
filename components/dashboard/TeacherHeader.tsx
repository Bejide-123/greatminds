"use client";

import { ChevronRight, Bell, Menu } from "lucide-react";
import { useUser } from "@/components/auth/UserProvider";

type TeacherHeaderProps = {
  onMenuClick?: () => void;
};

export default function TeacherHeader({ onMenuClick }: TeacherHeaderProps) {
  const { user } = useUser();
  const initials =
    user?.displayName
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "";

  return (
    <header className="fixed top-0 left-0 right-0 lg:left-64 h-16 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between gap-space-sm px-gutter sm:px-gutter-lg">
      <div className="flex min-w-0 items-center gap-space-sm sm:gap-space-md">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-1 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded-lg transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <span className="md:hidden truncate font-title-md text-body-sm text-primary font-semibold">
          {user?.className ?? "Class Desk"}
        </span>

        <div className="hidden md:flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant">
          <span className="hover:text-on-surface">Primary Section</span>
          <ChevronRight className="w-4 h-4 text-outline shrink-0" />
          <span className="hover:text-on-surface">Upper Primary Wing</span>
          <ChevronRight className="w-4 h-4 text-outline shrink-0" />
          <span className="text-primary font-title-md">
            {user?.className ?? "Class Desk"}
          </span>
        </div>
        <div className="hidden md:block h-4 w-px bg-surface-container-highest" />
      </div>

      <div className="flex items-center gap-space-sm sm:gap-space-lg shrink-0">
        <button
          type="button"
          aria-label="Notifications"
          className="relative p-space-xs text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded-lg transition-colors"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-secondary-container rounded-full" />
        </button>
        <div className="flex items-center gap-space-sm pl-space-xs sm:pl-space-sm">
          <div className="hidden sm:flex flex-col text-right">
            <span className="font-title-md text-body-sm text-on-surface leading-tight">
              {user?.displayName}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
              {user?.className ?? "Teacher"}
            </span>
          </div>
          <div className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center text-secondary font-bold text-xs ring-2 ring-secondary-container/30 shrink-0">
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}
