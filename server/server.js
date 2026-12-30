require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const closeExpiredInterviews = require("./utils/closeExpiredInterviews");

const app = express();



const allowedOrigins = new Set([
	"http://localhost:5173",
	"http://localhost:5174",
	"https://hirematch-job.vercel.app",
	...(process.env.CORS_ORIGINS
		? process.env.CORS_ORIGINS.split(",").map((origin) => origin.trim())
		: []),
	...(process.env.CLIENT_URL ? [process.env.CLIENT_URL.trim()] : []),
]);

const isAllowedOrigin = (origin) => {
	if (!origin || allowedOrigins.has(origin)) {
		return true;
	}

	try {
		const url = new URL(origin);
		return (
			url.protocol === "https:" &&
			(url.hostname === "hirematch-job.vercel.app" ||
				url.hostname.endsWith(".hirematch-job.vercel.app") ||
				(url.hostname.startsWith("hirematch-job-") &&
					url.hostname.endsWith(".vercel.app")))
		);
	} catch {
		return false;
	}
};

app.use(
	cors({
		origin: (origin, callback) => {
			if (isAllowedOrigin(origin)) {
				callback(null, true);
			} else {
				callback(new Error("Not allowed by CORS"));
			}
		},
	}),
);


app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
	res.json({ ok: true });
});

// API routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/profile/resume", require("./routes/resumes"));
app.use("/api/profile", require("./routes/profile"));
app.use("/api/jobs", require("./routes/jobs"));
app.use("/api/applications", require("./routes/applications"));
app.use("/api/notifications", require("./routes/notifications"));

// Handle unknown routes
app.use((req, res) => {
	res.status(404).json({ message: "Route not found" });
});

// Central error handler
app.use((err, req, res, next) => {
	if (res.headersSent) {
		return next(err);
	}

	if (err.message === "Not allowed by CORS") {
		return res.status(403).json({ message: "Not allowed by CORS" });
	}

	if (err.name === "CastError") {
		return res.status(400).json({ message: "Invalid id" });
	}

	if (err.name === "ValidationError") {
		return res.status(400).json({ message: err.message });
	}

	if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
		return res.status(401).json({ message: "Invalid or expired token" });
	}

	console.error(err);

	res.status(500).json({ message: "Server error" });
});

// Connect to MongoDB before starting the server
mongoose
	.connect(process.env.MONGO_URI)
	.then(() => {
		const closeExpired = () => {
			closeExpiredInterviews().catch((err) => {
				console.error("Failed to close expired interviews:", err);
			});
		};
		closeExpired();
		const interviewExpiryInterval = setInterval(closeExpired, 60_000);
		interviewExpiryInterval.unref();

		const port = process.env.PORT || 4000;

		app.listen(port, () => {
			console.log(`API running on http://localhost:${port}`);
		});
	})
	.catch((err) => {
		console.error("Mongo connection failed:", err.message);
		process.exit(1);
	});
