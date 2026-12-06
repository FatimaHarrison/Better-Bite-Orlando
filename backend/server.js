import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";

//Route Imports
import authRoutes from "./routes/authRoutes.js";
import recipeRoutes from "./routes/recipeRoutes.js";
import placeRoutes from "./routes/placeRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import apiLimiter from "./middleware/rateLimiter.js";

const app = express();

// Trust the local Nginx reverse proxy
app.set("trust proxy", "loopback");

// Default origins for development and local testing
const defaultOrigins = [
  "https://dev.betterbiteorlando.com",
  "https://test.betterbiteorlando.com",
  "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:8080",
];

// Allow environment-specific CORS configuration
const allowedOrigins = process.env.CORS_ALLOWED_ORIGINS
  ? process.env.CORS_ALLOWED_ORIGINS.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : defaultOrigins;

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);


// Public mobile endpoints that do not require authentication
const mobilePublicRoutes = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/password-reset",
  "/contact",
]);

// Protect state-changing requests
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  const origin = req.get("Origin");
  const authorization = req.get("Authorization");

  const isMobileRequest =
    origin === undefined &&
    req.get("X-BBO-Client") === "mobile";

  if (isMobileRequest) {
    // Native requests must not depend on browser cookies
    const hasCookies = Boolean(req.get("Cookie"));

    const isPublicRoute =
      req.method === "POST" &&
      mobilePublicRoutes.has(req.path) &&
      req.is("application/json");

    const isProtectedRoute =
      (req.method === "PATCH" &&
        ["/auth/profile", "/auth/password", "/auth/notifications"]
          .includes(req.path)) ||
      (req.method === "POST" && req.path === "/favorites") ||
      (req.method === "DELETE" &&
        /^\/favorites\/\d+$/.test(req.path));

    const hasBearerToken =
      /^Bearer\s+\S+$/i.test(authorization || "");

    if (
      !hasCookies &&
      (isPublicRoute || (isProtectedRoute && hasBearerToken))
    ) {
      req.isNativeClient = true;
      return next();
    }

    return res.status(403).json({
      status: "error",
      error: "Mobile request is not allowed",
    });
  }

  // Preserve existing website origin protection
  if (
    (process.env.NODE_ENV === "production" ||
      process.env.COOKIE_SAME_SITE === "none") &&
    !allowedOrigins.includes(origin)
  ) {
    return res.status(403).json({
      status: "error",
      error: "Request origin is not allowed",
    });
  }

  next();
});

// Rate Limiting Middleware
app.use(apiLimiter);

const port = Number(process.env.PORT || 3001);
const host = "127.0.0.1";

//Body Parsing Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/auth", authRoutes);
app.use("/recipes", recipeRoutes);
app.use("/places", placeRoutes);
app.use("/contact", contactRoutes);
app.use("/favorites", favoriteRoutes);

app.listen(port, host, () => {
  console.log(`API listening at http://${host}:${port}`);
});
