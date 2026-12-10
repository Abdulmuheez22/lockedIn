  import type { NextFunction, Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../src/index.js";
import { usersTable } from "../src/db/schema.js";

export const requireAdmin = async ( req: Request, res: Response, next: NextFunction ) => {

  if (!req.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const [user] = await db
      .select({ role: usersTable.role })
      .from(usersTable)
      .where(eq(usersTable.id, req.userId))
      .limit(1);

    if (user?.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    return next();
  } catch (error) {
    console.error("Unable to verify admin access:", error);
    return res.status(500).json({ message: "Unable to verify admin access" });
  }
};
