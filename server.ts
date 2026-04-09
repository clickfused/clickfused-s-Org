import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import admin from "firebase-admin";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin
const configPath = path.join(__dirname, "firebase-applet-config.json");
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));

admin.initializeApp({
  projectId: firebaseConfig.projectId,
});

// Use the specific firestoreDatabaseId from the config
const db = admin.firestore(firebaseConfig.firestoreDatabaseId);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  
  // CORS for tracking script
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // Tracking API
  app.post("/api/track", async (req, res) => {
    try {
      const data = req.body;
      const { type, uid, sessionId, domain, timestamp, ...metadata } = data;

      if (!uid || !sessionId) {
        return res.status(400).json({ error: "Missing uid or sessionId" });
      }

      const ts = admin.firestore.Timestamp.fromDate(new Date(timestamp));

      // 1. Update/Create User
      const userRef = db.collection("users").doc(uid);
      const userDoc = await userRef.get();
      if (!userDoc.exists) {
        await userRef.set({
          uid,
          firstSeen: ts,
          lastSeen: ts,
          domains: [domain]
        });
      } else {
        await userRef.update({
          lastSeen: ts,
          domains: admin.firestore.FieldValue.arrayUnion(domain)
        });
      }

      // 2. Create/Update Session
      const sessionRef = db.collection("sessions").doc(sessionId);
      const sessionDoc = await sessionRef.get();
      if (!sessionDoc.exists) {
        await sessionRef.set({
          sessionId,
          uid,
          startTime: ts,
          domain,
          source: metadata.source || "Direct",
          inferredIntent: metadata.inferredIntent || "Browsing",
          referrer: metadata.referrer || "",
          keyword: metadata.keyword || "",
          landingPage: metadata.pageUrl || "",
          device: metadata.device || "Unknown",
          browser: metadata.browser || "Unknown"
        });
      }

      // 3. Log Event
      const eventId = `${sessionId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await db.collection("events").doc(eventId).set({
        eventId,
        sessionId,
        uid,
        type,
        domain,
        timestamp: ts,
        metadata: JSON.stringify(metadata),
        pageUrl: metadata.pageUrl || ""
      });

      res.status(200).json({ success: true });
    } catch (error) {
      console.error("Tracking error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Stats API for Dashboard
  app.get("/api/stats", async (req, res) => {
    try {
      const usersSnap = await db.collection("users").get();
      const sessionsSnap = await db.collection("sessions").get();
      const eventsSnap = await db.collection("events").get();

      const sources: Record<string, number> = {};
      sessionsSnap.forEach(doc => {
        const source = doc.data().source || "Direct";
        sources[source] = (sources[source] || 0) + 1;
      });

      // Recent events
      const recentEvents: any[] = [];
      const sortedEvents = eventsSnap.docs
        .map(doc => doc.data())
        .sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis())
        .slice(0, 10);

      res.json({
        totalUsers: usersSnap.size,
        totalSessions: sessionsSnap.size,
        totalEvents: eventsSnap.size,
        sources,
        recentEvents: sortedEvents
      });
    } catch (error) {
      console.error("Stats error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve track.js
  app.get("/track.js", (req, res) => {
    const trackerPath = path.join(__dirname, "src/lib/tracker.js");
    if (fs.existsSync(trackerPath)) {
      res.sendFile(trackerPath);
    } else {
      res.status(404).send("Tracker script not found");
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
