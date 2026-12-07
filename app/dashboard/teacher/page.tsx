import type { Metadata } from "next";
import TeacherPortalShell from "@/components/dashboard/TeacherPortalShell";
import TeacherWelcomeBanner from "@/components/dashboard/TeacherWelcomeBanner";
import ClassCohortCard from "@/components/dashboard/ClassCohortCard";
import AssessmentPulse from "@/components/dashboard/AssessmentPulse";
import TeacherTasks from "@/components/dashboard/TeacherTasks";
import AttentionQueue from "@/components/dashboard/AttentionQueue";
import TeacherNotices from "@/components/dashboard/TeacherNotices";
import TodaySchedule from "@/components/dashboard/TodaySchedule";
import CurriculumSubjects from "@/components/dashboard/CurriculumSubjects";
import ValidationStrip from "@/components/dashboard/ValidationStrip";

export const metadata: Metadata = {
  title: "Teacher Dashboard — Greatminds International School",
  description:
    "Class teacher portal — assessment ledger, psychomotor ratings, and broadsheet submission.",
};

export default function TeacherDashboardPage() {
  return (
    <TeacherPortalShell>
      <div className="flex flex-col w-full gap-space-xl pt-space-lg sm:pt-space-xl">
            <TeacherWelcomeBanner />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
              <ClassCohortCard />
              <AssessmentPulse />
            </div>

            <TeacherTasks />
            <AttentionQueue />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
              <TeacherNotices />
              <TodaySchedule />
            </div>

            <CurriculumSubjects />
            <ValidationStrip />
      </div>
    </TeacherPortalShell>
  );
}