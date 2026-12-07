import { asc, eq } from "drizzle-orm";
import type { Request, Response } from "express";
import { z } from "zod";
import { db } from "../src/index.js";
import { tutorialsTable } from "../src/db/schema.js";

const isValidDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  );
};

const tutorialInputSchema = z.object({
  title: z.string().trim().min(1).max(255),
  description: z.string().trim().max(5000),
  url: z
    .string()
    .trim()
    .max(2048)
    .refine((value) => {
      if (!value) return true;
      try {
        return ["http:", "https:"].includes(new URL(value).protocol);
      } catch {
        return false;
      }
    }, "Enter a valid HTTP or HTTPS tutorial link"),
  date: z.string().refine(isValidDate, "Enter a valid tutorial date"),
  time: z
    .string()
    .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Enter a valid tutorial time"),
});

const tutorialIdSchema = z.string().uuid();

const serializeTutorial = (
  tutorial: typeof tutorialsTable.$inferSelect,
) => ({
  ...tutorial,
  time: tutorial.time.slice(0, 5),
});

export const fetchTutorials = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const tutorials = await db
      .select()
      .from(tutorialsTable)
      .orderBy(asc(tutorialsTable.date), asc(tutorialsTable.time));

    return res.status(200).json(tutorials.map(serializeTutorial));
  } catch (error) {
    console.error("Unable to fetch tutorials:", error);
    return res.status(500).json({ message: "Unable to fetch tutorials" });
  }
};

export const createTutorial = async (req: Request, res: Response) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const input = tutorialInputSchema.safeParse(req.body);
  if (!input.success) {
    return res.status(400).json({
      message: "Invalid tutorial data",
      errors: input.error.issues,
    });
  }

  try {
    const [tutorial] = await db
      .insert(tutorialsTable)
      .values({ ...input.data, createdBy: userId })
      .returning();

    if (!tutorial) {
      return res.status(500).json({ message: "Unable to create tutorial" });
    }

    return res.status(201).json(serializeTutorial(tutorial));
  } catch (error) {
    console.error("Unable to create tutorial:", error);
    return res.status(500).json({ message: "Unable to create tutorial" });
  }
};

export const updateTutorial = async (req: Request, res: Response) => {
  const id = tutorialIdSchema.safeParse(req.params.id);
  if (!id.success) {
    return res.status(400).json({ message: "Invalid tutorial id" });
  }

  const input = tutorialInputSchema.safeParse(req.body);
  if (!input.success) {
    return res.status(400).json({
      message: "Invalid tutorial data",
      errors: input.error.issues,
    });
  }

  try {
    const [tutorial] = await db
      .update(tutorialsTable)
      .set({ ...input.data, updatedAt: new Date() })
      .where(eq(tutorialsTable.id, id.data))
      .returning();

    if (!tutorial) {
      return res.status(404).json({ message: "Tutorial not found" });
    }

    return res.status(200).json(serializeTutorial(tutorial));
  } catch (error) {
    console.error("Unable to update tutorial:", error);
    return res.status(500).json({ message: "Unable to update tutorial" });
  }
};

export const deleteTutorial = async (req: Request, res: Response) => {
  const id = tutorialIdSchema.safeParse(req.params.id);
  if (!id.success) {
    return res.status(400).json({ message: "Invalid tutorial id" });
  }

  try {
    const [deletedTutorial] = await db
      .delete(tutorialsTable)
      .where(eq(tutorialsTable.id, id.data))
      .returning({ id: tutorialsTable.id });

    if (!deletedTutorial) {
      return res.status(404).json({ message: "Tutorial not found" });
    }

    return res.status(200).json({ message: "Tutorial deleted successfully" });
  } catch (error) {
    console.error("Unable to delete tutorial:", error);
    return res.status(500).json({ message: "Unable to delete tutorial" });
  }
};
