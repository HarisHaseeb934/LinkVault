import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import errorHandler from "./middlewares/errorHandler.js";
import AppError from "./utils/AppError.js";
import linkRoute from "./routes/linkRoute.js";
import authRoute from "./routes/authRoute.js";
import userRoute from "./routes/userRoute.js";
import { authHandler, requireAuth } from "./middlewares/authHandler.js";

const corsOptions = {
  origin: `${process.env.FRONTEND_URL}`,
  credentials: true,
};

const app = express();

app.use(cors(corsOptions));

app.set("trust proxy", 1);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());
app.use(express.static(path.join(import.meta.dirname, "..", "public")));

app.use(authRoute);
app.use(authHandler);
app.use(requireAuth, userRoute);
app.use(requireAuth, linkRoute);

app.use((req, res, next) => {
  const err = new AppError("Not Found", 404);
  next(err);
});

app.use(errorHandler);

export default app;
