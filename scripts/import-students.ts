// scripts/import-students.ts
//
//   npx tsx scripts/import-students.ts data/students.csv --dry   -> preview only
//   npx tsx scripts/import-students.ts data/students.csv         -> import
//
// Reads the Google Form export. Headers are matched loosely, so
// "Admission Number", "admission no", "Date of Birth", "DOB"... all work.
//
// Each student gets a login: admission number + surname in lowercase.
// Safe to re-run: existing students are updated, passwords are NOT reset.
import "dotenv/config";
import fs from "node:fs";
import bcrypt from "bcryptjs";
import { parse } from "csv-parse/sync";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL! }),
});

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const dry = args.includes("--dry");

if (!file) {
  console.error("Usage: npx tsx scripts/import-students.ts <file.csv> [--dry]");
  process.exit(1);
}

type Sex = "MALE" | "FEMALE";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const titleCase = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/(^|[\s'-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());

// CSV column name (normalised) -> our field
const ALIASES = {
  admissionNumber: ["admissionnumber", "admissionno", "admno", "admission"],
  surname: ["surname", "lastname", "familyname"],
  firstName: ["firstname", "givenname"],
  otherName: ["othername", "othernames", "middlename"],
  sex: ["sex", "gender"],
  dateOfBirth: ["dateofbirth", "dob", "birthdate"],
  className: ["class", "currentclass", "classroom", "classassigned"],
  guardianName: ["guardianname", "parentname", "parentguardianname"],
  guardianPhone: ["guardianphone", "parentphone", "guardianphonenumber", "phonenumber", "phone"],
  guardianEmail: ["guardianemail", "parentemail", "email", "emailaddress"],
} as const;
type Field = keyof typeof ALIASES;

const REQUIRED: Field[] = [
  "admissionNumber", "surname", "firstName", "sex",
  "dateOfBirth", "className", "guardianName", "guardianPhone",
];

function normalizePhone(raw: string) {
  let p = raw.replace(/[\s()-]/g, "");
  if (p.startsWith("+234")) p = "0" + p.slice(4);
  else if (p.startsWith("234") && p.length === 13) p = "0" + p.slice(3);
  else if (/^[789]\d{9}$/.test(p)) p = "0" + p; // Excel dropped the leading 0
  return /^0[789][01]\d{8}$/.test(p) ? p : null;
}

function parseSex(raw: string): Sex | null {
  const s = norm(raw);
  if (["male", "m", "boy"].includes(s)) return "MALE";
  if (["female", "f", "girl"].includes(s)) return "FEMALE";
  return null;
}

// Day-first (the form sheet is set to UK locale). Month-first is only used
// when the numbers make day-first impossible (e.g. 03/25/2019).
function parseDob(raw: string): Date | null {
  const s = raw.trim();
  let y: number, m: number, d: number;

  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  const dmy = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/);
  if (iso) {
    y = +iso[1]; m = +iso[2]; d = +iso[3];
  } else if (dmy) {
    const a = +dmy[1], b = +dmy[2];
    y = +dmy[3];
    if (b > 12 && a <= 12) { m = a; d = b; } else { d = a; m = b; }
  } else {
    return null;
  }

  const dt = new Date(Date.UTC(y, m - 1, d));
  const valid =
    dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  return valid ? dt : null;
}

async function main() {
  const rows = parse(fs.readFileSync(file!), {
    columns: true,
    bom: true,
    skip_empty_lines: true,
    trim: true,
  }) as Record<string, string>[];

  if (rows.length === 0) {
    console.error("The CSV has no rows.");
    process.exit(1);
  }

  // Map each field to the CSV header that holds it.
  const headers = Object.keys(rows[0]);
  const headerFor = {} as Partial<Record<Field, string>>;
  for (const field of Object.keys(ALIASES) as Field[]) {
    headerFor[field] = headers.find((h) =>
      (ALIASES[field] as readonly string[]).includes(norm(h))
    );
  }
  const missing = REQUIRED.filter((f) => !headerFor[f]);
  if (missing.length) {
    console.error(`Could not find columns for: ${missing.join(", ")}`);
    console.error(`Headers in your CSV: ${headers.join(" | ")}`);
    process.exit(1);
  }
  const get = (row: Record<string, string>, f: Field) =>
    (headerFor[f] ? row[headerFor[f]!] : "")?.trim() ?? "";

  const classes = await prisma.schoolClass.findMany();
  const classByKey = new Map(classes.map((c) => [norm(c.name), c]));
  const kg = classes.find((c) => c.name === "Kindergarten");
  if (kg) classByKey.set("kg", kg);

  const errors: string[] = [];
  const warnings: string[] = [];
  type Student = {
    line: number;
    admissionNumber: string;
    surname: string;
    firstName: string;
    otherName: string | null;
    sex: Sex;
    dateOfBirth: Date;
    classId: string;
    className: string;
    guardianName: string;
    guardianPhone: string;
    guardianEmail: string | null;
  };
  const byAdmission = new Map<string, Student>();

  rows.forEach((r, i) => {
    const line = i + 2;
    const admissionNumber = get(r, "admissionNumber").toUpperCase().replace(/\s+/g, "");
    const surname = titleCase(get(r, "surname"));
    const firstName = titleCase(get(r, "firstName"));
    const otherName = titleCase(get(r, "otherName")) || null;
    const sex = parseSex(get(r, "sex"));
    const dateOfBirth = parseDob(get(r, "dateOfBirth"));
    const cls = classByKey.get(norm(get(r, "className")));
    const guardianName = titleCase(get(r, "guardianName"));
    const rawPhone = get(r, "guardianPhone");
    const phone = normalizePhone(rawPhone);
    const rawEmail = get(r, "guardianEmail").toLowerCase();
    const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(rawEmail);

    const problems: string[] = [];
    if (!admissionNumber) problems.push("missing admission number");
    if (!surname) problems.push("missing surname");
    if (!firstName) problems.push("missing first name");
    if (!sex) problems.push(`unknown sex "${get(r, "sex")}"`);
    if (!dateOfBirth) problems.push(`bad date of birth "${get(r, "dateOfBirth")}"`);
    if (!cls) problems.push(`unknown class "${get(r, "className")}"`);
    if (!guardianName) problems.push("missing guardian name");

    if (problems.length) {
      errors.push(`Row ${line} (${firstName} ${surname}): ${problems.join(", ")}`);
      return;
    }

    // Phone and email problems are warnings: they don't affect login.
    if (!phone) warnings.push(`Row ${line} (${firstName} ${surname}): odd phone "${rawPhone}", saved as typed`);
    if (rawEmail && !emailOk) warnings.push(`Row ${line} (${firstName} ${surname}): bad email "${rawEmail}", left blank`);

    if (byAdmission.has(admissionNumber)) {
      const earlier = byAdmission.get(admissionNumber)!;
      warnings.push(
        `Admission number ${admissionNumber} appears twice (rows ${earlier.line} and ${line}). Kept row ${line}, the later submission.`
      );
    }
    byAdmission.set(admissionNumber, {
      line,
      admissionNumber,
      surname,
      firstName,
      otherName,
      sex: sex!,
      dateOfBirth: dateOfBirth!,
      classId: cls!.id,
      className: cls!.name,
      guardianName,
      guardianPhone: phone ?? rawPhone,
      guardianEmail: rawEmail && emailOk ? rawEmail : null,
    });
  });

  const students = [...byAdmission.values()];

  // Admission numbers already in the database: update is only OK if it is
  // the same child. A different surname means a clash (e.g. leftover mock data).
  const existing = await prisma.student.findMany({
    where: { admissionNumber: { in: students.map((s) => s.admissionNumber) } },
    select: { admissionNumber: true, surname: true, firstName: true },
  });
  const existingByAdm = new Map(existing.map((e) => [e.admissionNumber, e]));
  for (const s of students) {
    const e = existingByAdm.get(s.admissionNumber);
    if (e && e.surname.toLowerCase() !== s.surname.toLowerCase()) {
      errors.push(
        `Row ${s.line}: ${s.admissionNumber} already belongs to ${e.firstName} ${e.surname} in the database (CSV says ${s.firstName} ${s.surname}). Delete the old mock students first.`
      );
    }
  }

  if (warnings.length) {
    console.warn("\nWarnings:");
    warnings.forEach((w) => console.warn("  - " + w));
  }
  if (errors.length) {
    console.error("\nFix these rows in the CSV, then run again. Nothing was imported:\n");
    errors.forEach((e) => console.error("  - " + e));
    process.exit(1);
  }

  const perClass = new Map<string, number>();
  students.forEach((s) => perClass.set(s.className, (perClass.get(s.className) ?? 0) + 1));
  console.log(
    `\n${rows.length} rows in the CSV -> ${students.length} students ` +
      `(${students.length - existing.length} new, ${existing.length} already in the database)`
  );
  console.table(
    classes
      .map((c) => ({ class: c.name, students: perClass.get(c.name) ?? 0, sortOrder: c.sortOrder }))
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(({ class: cl, students: n }) => ({ class: cl, students: n }))
  );

  if (dry) {
    console.log("Dry run only. Nothing was written.");
    return;
  }

  let done = 0;
  for (const s of students) {
    const user = await prisma.user.upsert({
      where: { username: s.admissionNumber },
      update: {}, // never overwrite an existing password
      create: {
        username: s.admissionNumber,
        // Password = surname in lowercase; login lowercases + trims what is typed.
        passwordHash: await bcrypt.hash(s.surname.trim().toLowerCase(), 10),
        role: "STUDENT",
        mustChangePassword: false, // the school's scheme is admission no. + surname
      },
    });
    const data = {
      surname: s.surname,
      firstName: s.firstName,
      otherName: s.otherName,
      sex: s.sex,
      dateOfBirth: s.dateOfBirth,
      classId: s.classId,
      guardianName: s.guardianName,
      guardianPhone: s.guardianPhone,
      guardianEmail: s.guardianEmail,
    };
    await prisma.student.upsert({
      where: { admissionNumber: s.admissionNumber },
      update: { ...data, userId: user.id },
      create: { ...data, admissionNumber: s.admissionNumber, userId: user.id },
    });
    if (++done % 10 === 0) console.log(`  ${done}/${students.length}...`);
  }
  console.log(`Imported ${students.length} students.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());