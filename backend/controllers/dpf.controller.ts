import type { Request, Response } from "express";
import { dpfSchema } from "../utils/zodshema.js";
import { db } from "../src/index.js";
import { dpfTable, usersTable } from "../src/db/schema.js";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";

const ADMIN_MEMBER_LEVELS = [
  "100 Level",
  "200 Level",
  "300 Level",
  "400 Level",
] as const;

const getTodayEntryDate = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });

const shiftEntryDate = (entryDate: string, days: number) => {
  const date = new Date(`${entryDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const getCurrentStreak = (entryDates: string[]) => {
  const dates = new Set(entryDates);
  let dateToCheck = getTodayEntryDate();

  if (!dates.has(dateToCheck)) dateToCheck = shiftEntryDate(dateToCheck, -1);

  let streak = 0;
  while (dates.has(dateToCheck)) {
    streak += 1;
    dateToCheck = shiftEntryDate(dateToCheck, -1);
  }
  return streak;
};

export const dpfRegistrationHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const request = dpfSchema.safeParse(req.body);

    if (!request.success) {
      console.log("Invalid DPf data: ", request.error);
      return res.status(400).json({ message: "Invalid DPf data" });
    }

    const dpfData = request.data;

    await db.insert(dpfTable).values({
      userId,
      entryDate: getTodayEntryDate(),
      studyMinutes: dpfData.studyMinutes,
      coursesStudied: dpfData.coursesStudied,
      studyMethods: dpfData.studyMethods,
      studyTechniques: dpfData.studyTechniques,
      focusLevel: dpfData.focusLevel,
      emotionalState: dpfData.emotionalState,
      understanding: dpfData.understanding,
      challengeFaced: dpfData.challengeFaced,
      whatWentWell: dpfData.whatWentWell,
      whatToImprove: dpfData.whatToImprove,
      nextDayPlan: dpfData.nextDayPlan ?? null,
    });

    return res.status(201).json({ message: "DPF registered successfully" });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return res.status(409).json({
        message:
          "Your Daily Performance Form for today has already been submitted. Please return tomorrow to complete your next entry.",
      });
    }

    console.error("dpfRegistrationHandler error:", error);
    return res.status(500).json({ message: "Error registering DPF" });
  }
};

export const fetchTodayDpfStatusHandler = async ( req: Request, res: Response, ) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const entries = await db
      .select({ entryDate: dpfTable.entryDate })
      .from(dpfTable)
      .where(eq(dpfTable.userId, userId));

    const entryDates = entries.map((entry) => entry.entryDate);
    return res.status(200).json({
      logged: entryDates.includes(getTodayEntryDate()),
      streak: getCurrentStreak(entryDates),
    });
  } catch (error) {
    console.error("fetchTodayDpfStatusHandler error:", error);
    return res.status(500).json({ message: "Error checking today's DPF status" });
  }
};

export const fetchDpfAnalyticsHandler = async ( req: Request, res: Response ) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const entries = await db.select({
        id: dpfTable.id,
        entryDate: dpfTable.entryDate,
        studyMinutes: dpfTable.studyMinutes,
        coursesStudied: dpfTable.coursesStudied,
        studyMethods: dpfTable.studyMethods,
        studyTechniques: dpfTable.studyTechniques,
        focusLevel: dpfTable.focusLevel,
        emotionalState: dpfTable.emotionalState,
        understanding: dpfTable.understanding,
        challengeFaced: dpfTable.challengeFaced,
        whatWentWell: dpfTable.whatWentWell,
        whatToImprove: dpfTable.whatToImprove,
        nextDayPlan: dpfTable.nextDayPlan,
      }).from(dpfTable).where(eq(dpfTable.userId, userId)).orderBy(desc(dpfTable.entryDate));

    return res.status(200).json({ entries });
  } catch (error) {
    console.error("fetchDpfAnalyticsHandler error:", error);
    return res.status(500).json({ message: "Error fetching DPF analytics" });
  }
};

export const fetchAllDpfAnalyticsHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const [memberCount] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(usersTable);

    const levels = await db
      .select({ level: usersTable.level })
      .from(usersTable)
      .where(eq(usersTable.role, "member"))
      .groupBy(usersTable.level)
      .orderBy(usersTable.level);

    const entries = await db
      .select({
        id: dpfTable.id,
        userId: dpfTable.userId,
        memberName: usersTable.fullName,
        role: usersTable.role,
        level: usersTable.level,
        department: usersTable.department,
        entryDate: dpfTable.entryDate,
        studyMinutes: dpfTable.studyMinutes,
        coursesStudied: dpfTable.coursesStudied,
        studyMethods: dpfTable.studyMethods,
        studyTechniques: dpfTable.studyTechniques,
        focusLevel: dpfTable.focusLevel,
        emotionalState: dpfTable.emotionalState,
        understanding: dpfTable.understanding,
        challengeFaced: dpfTable.challengeFaced,
      })
      .from(dpfTable)
      .innerJoin(usersTable, eq(dpfTable.userId, usersTable.id))
      .orderBy(desc(dpfTable.entryDate));

    return res.status(200).json({
      entries,
      levels: levels.map((item) => item.level),
      totalMembers: memberCount?.total ?? 0,
    });
  } catch (error) {
    console.error("fetchAllDpfAnalyticsHandler error:", error);
    return res.status(500).json({ message: "Error fetching general DPF analytics" });
  }
};

export const fetchAdminMembersHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const members = await db
      .select({
        id: usersTable.id,
        fullName: usersTable.fullName,
        level: usersTable.level,
        department: usersTable.department,
      })
      .from(usersTable)
      .where(inArray(usersTable.level, ADMIN_MEMBER_LEVELS))
      .orderBy(asc(usersTable.level), asc(usersTable.fullName));

    return res.status(200).json({ members });
  } catch (error) {
    console.error("fetchAdminMembersHandler error:", error);
    return res.status(500).json({ message: "Error fetching members" });
  }
};

export const fetchLeaderboardHandler = async (req: Request, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const [requestingUser] = await db
      .select({
        level: usersTable.level,
      })
      .from(usersTable)
      .where(eq(usersTable.id, req.userId))
      .limit(1);

    if (!requestingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const entries = await db
      .select({
        id: dpfTable.id,
        userId: usersTable.id,
        memberName: usersTable.fullName,
        level: usersTable.level,
        entryDate: dpfTable.entryDate,
        studyMinutes: dpfTable.studyMinutes,
      })
      .from(usersTable)
      .leftJoin(dpfTable, eq(dpfTable.userId, usersTable.id))
      .where(eq(usersTable.level, requestingUser.level))
      .orderBy(desc(dpfTable.entryDate));

    return res.status(200).json({ entries });
  } catch (error) {
    console.error("fetchLeaderboardHandler error:", error);
    return res.status(500).json({ message: "Error fetching leaderboard" });
  }
};
