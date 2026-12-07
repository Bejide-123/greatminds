"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  BookOpen,
  UserCheck,
  Brain,
  ClipboardList,
  Clock,
  X,
  type LucideIcon,
} from "lucide-react";
import { NAV_ITEMS } from "@/lib/teacher-data";
import LogoutButton from "./LogoutButton";
import { useUser } from "@/components/auth/UserProvider";

const ICON_MAP: Record<string, LucideIcon> = {
  grid: LayoutGrid,
  book: BookOpen,
  usercheck: UserCheck,
  brain: Brain,
  clipboard: ClipboardList,
  clock: Clock,
};

type TeacherSidebarProps = {
  mobileOpen?: boolean;
  onClose?: () => void;
};

export default function TeacherSidebar({
  mobileOpen = false,
  onClose,
}: TeacherSidebarProps) {
  const { user } = useUser();
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-[#0B1D3A] z-50 flex flex-col justify-between overflow-y-auto shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col">
          {/* Logo */}
          <div className="h-16 px-space-lg flex items-center justify-between gap-space-sm bg-[#08152b]">
            <div className="flex items-center gap-space-sm">
              <Image
                src="/Greatminds-International-School-Crest.png"
                alt="Great Minds Nursery and Primary School Crest"
                width={36}
                height={36}
                className="h-8 w-auto object-contain"
              />
              <div className="flex flex-col">
                <span className="font-title-md text-headline-sm text-surface-container-lowest leading-tight tracking-tight">
                  Greatminds
                </span>
                <span className="font-label-sm text-label-sm text-primary-fixed-dim tracking-wider uppercase">
                  International School
                </span>
              </div>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="lg:hidden p-1.5 rounded-lg text-primary-fixed-dim hover:text-surface-container-lowest hover:bg-[#122B55] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

        {/* Role switcher */}
        <div className="px-space-md pt-space-md pb-space-sm">
          <div className="flex items-center justify-between bg-[#122B55] p-space-xs rounded-lg">
            <a
              href="#"
              className="flex-1 text-center py-space-xs font-label-sm text-label-sm text-primary-fixed-dim hover:text-surface-container-lowest transition-colors"
            >
              Pupil
            </a>
            <a
              href="#"
              className="flex-1 text-center py-space-xs font-label-sm text-label-sm text-surface-container-lowest bg-[#1e3a8a] rounded font-bold"
            >
              Teacher
            </a>
            <a
              href="#"
              className="flex-1 text-center py-space-xs font-label-sm text-label-sm text-primary-fixed-dim hover:text-surface-container-lowest transition-colors"
            >
              Admin
            </a>
          </div>
        </div>

        <div className="px-space-lg pt-space-xs pb-space-xs">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline-variant">
            Primary Staff Portal
          </span>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-space-xs px-space-sm overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.icon];
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "flex items-center justify-between px-space-md py-space-xs text-surface-container-lowest bg-[#122B55] rounded-lg border-l-4 border-secondary-container transition-colors"
                    : "flex items-center justify-between px-space-md py-space-xs text-primary-fixed-dim hover:bg-[#122B55] hover:text-surface-container-lowest rounded-lg transition-colors group"
                }
              >
                <div className="flex items-center gap-space-md">
                  <Icon
                    className={
                      isActive
                        ? "text-secondary-container w-5 h-5"
                        : "text-outline-variant group-hover:text-primary-fixed w-5 h-5"
                    }
                  />
                  <span className="font-body-md text-body-sm font-semibold">
                    {item.label}
                  </span>
                </div>
                {"badge" in item && item.badge && (
                  <span
                    className={`font-label-sm text-label-sm px-space-xs py-[1px] rounded ${item.badge.color} flex items-center gap-1`}
                  >
                    {"dot" in item.badge && item.badge.dot && (
                      <span className={`w-1.5 h-1.5 rounded-full ${item.badge.dot}`} />
                    )}
                    {item.badge.text}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Class sync chip */}
      <div className="p-space-md bg-[#08152b]">
        <div className="flex items-center gap-space-sm p-space-sm rounded-lg bg-[#122B55]/50">
          <div className="w-2 h-2 rounded-full bg-on-tertiary-container" />
          <div className="flex flex-col">
            <span className="font-label-sm text-label-sm text-surface-container-lowest">
              Class Sync Status
            </span>
            <span className="font-body-sm text-[11px] text-primary-fixed-dim">
              {user?.className}
            </span>
          </div>
        </div>
        <LogoutButton />
      </div>
    </aside>
    </>
  );
}