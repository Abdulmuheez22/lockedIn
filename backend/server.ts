import cors from "cors"
import express from "express"
import cookieParser from "cookie-parser";
import env from "./config/env.js";
import auth from "./routes/auth.route.js";
import endpointlogger from "./middleware/endpointlogger.js";
import dpfRouter from "./routes/dpf.route.js";
import memberDashboardRouter from "./routes/memberdashboard.route.js";
import documentRouter from "./routes/document.route.js";
import tutorialRouter from "./routes/tutorial.route.js";

const app = express();


app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://locked-in-circle.vercel.app",
      "https://locked-in-circle.netlify.app"
    ],
    credentials: true,
  })
);

app.use(express.json())

app.use(cookieParser())

app.use(endpointlogger)

app.get("/api/health", (_req, res) => {
  try {
    res.status(200).json({ message: "Server is healthy" });
  } catch (error) {
    console.error("Health check failed:", error);
    res.status(500).json({ message: "Server is unhealthy", error });
  }
});

app.use("/api/auth", auth)

app.use("/api/dpf", dpfRouter)

app.use("/api/dashboard/member", memberDashboardRouter)

app.use("/api/document", documentRouter)

app.use("/api/tutorials", tutorialRouter)


const port = env.port;

app.listen(port, () => console.log(`LockedIn Circle server is running on http://localhost:${port}`));
