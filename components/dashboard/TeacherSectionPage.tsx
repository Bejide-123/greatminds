import type { ReactNode } from "react";
import TeacherPortalShell from "@/components/dashboard/TeacherPortalShell";

type TeacherSectionPageProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export default function TeacherSectionPage({
  title,
  description,
  children,
}: TeacherSectionPageProps) {
  return (
    <TeacherPortalShell>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-space-lg pt-space-lg sm:pt-space-xl">
        <header>
          <h1 className="font-headline-lg text-headline-md sm:text-headline-lg font-bold text-primary">
            {title}
          </h1>
          <p className="mt-1 font-body-md text-body-sm sm:text-body-md text-on-surface-variant">
            {description}
          </p>
        </header>
        {children}
      </div>
    </TeacherPortalShell>
  );
}
