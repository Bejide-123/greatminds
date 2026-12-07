import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";

const NO_STORE = { "Cache-Control": "no-store" };

function calculateAge(dob: Date, now: Date) {
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - dob.getUTCMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && now.getUTCDate() < dob.getUTCDate())
  ) {
    age -= 1;
  }
  return age;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE }
    );
  }
  if (user.role !== "TEACHER") {
    return NextResponse.json(
      { error: "Teacher access required." },
      { status: 403, headers: NO_STORE }
    );
  }

  const teacher = await prisma.teacher.findUnique({
    where: { userId: user.id },
    select: {
      id: true,
      classId: true,
      status: true,
      schoolClass: { select: { id: true, name: true } },
    },
  });

  if (!teacher || teacher.status !== "ACTIVE") {
    return NextResponse.json(
      { error: "No active teacher profile is linked to this account." },
      { status: 409, headers: NO_STORE }
    );
  }

  const students = await prisma.student.findMany({
    where: { classId: teacher.classId, status: "ACTIVE" },
    select: { sex: true, dateOfBirth: true },
  });

  const total = students.length;
  const girlsCount = students.filter((student) => student.sex === "FEMALE").length;
  const boysCount = students.filter((student) => student.sex === "MALE").length;

  const girlsPercent =
    total > 0 ? Number(((girlsCount / total) * 100).toFixed(1)) : 0;
  const boysPercent =
    total > 0 ? Number(((boysCount / total) * 100).toFixed(1)) : 0;

  const now = new Date();
  const ages = students
    .map((student) => calculateAge(student.dateOfBirth, now))
    .filter((age) => age >= 0 && age <= 100);
  const ageRange =
    ages.length > 0
      ? { min: Math.min(...ages), max: Math.max(...ages) }
      : null;

  return NextResponse.json(
    {
      classId: teacher.schoolClass.id,
      className: teacher.schoolClass.name,
      total,
      girls: { count: girlsCount, percent: girlsPercent },
      boys: { count: boysCount, percent: boysPercent },
      ageRange,
    },
    { headers: NO_STORE }
  );
}
