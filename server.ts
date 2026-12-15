import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const DATA_URL_RE = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/;
const MAX_IMAGE_BASE64_LEN = 2_500_000;
const PORTAL_STATE_FILE = path.join(__dirname, ".vkla-portal-state.json");

interface StoredPortalEnvelope {
  updatedAt: number;
  state: Record<string, unknown>;
}

let inMemoryPortalState: StoredPortalEnvelope | null = null;

function loadPortalStateFromDisk(): StoredPortalEnvelope | null {
  if (inMemoryPortalState) return inMemoryPortalState;
  try {
    if (!fs.existsSync(PORTAL_STATE_FILE)) return null;
    const raw = fs.readFileSync(PORTAL_STATE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoredPortalEnvelope>;
    if (
      parsed &&
      typeof parsed.updatedAt === "number" &&
      Number.isFinite(parsed.updatedAt) &&
      parsed.state &&
      typeof parsed.state === "object" &&
      !Array.isArray(parsed.state)
    ) {
      inMemoryPortalState = {
        updatedAt: parsed.updatedAt,
        state: parsed.state as Record<string, unknown>,
      };
      return inMemoryPortalState;
    }
  } catch {
    // Ignore unreadable state cache
  }
  return null;
}

function savePortalStateToDisk(envelope: StoredPortalEnvelope): void {
  inMemoryPortalState = envelope;
  try {
    const tmpPath = `${PORTAL_STATE_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(envelope), "utf8");
    fs.renameSync(tmpPath, PORTAL_STATE_FILE);
  } catch {
    // Ignore disk persistence errors if read-only filesystem
  }
}

interface ParsedImagePart {
  inlineData: {
    mimeType: string;
    data: string;
  };
}

function parseImageDataUrl(raw: unknown): ParsedImagePart | null {
  if (typeof raw !== "string" || raw.length > MAX_IMAGE_BASE64_LEN) {
    return null;
  }
  const match = DATA_URL_RE.exec(raw.trim());
  if (!match) return null;
  const mimeType = match[1] === "image/jpg" ? "image/jpeg" : match[1];
  const data = match[2];
  if (!data || data.length < 100) return null;
  return {
    inlineData: {
      mimeType,
      data,
    },
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function verifyWithRetry(
  ai: GoogleGenAI,
  referenceParts: ParsedImagePart[],
  candidatePart: ParsedImagePart,
) {
  const promptText = [
    `You are verifying staff attendance by human facial identity ONLY.`,
    `The first ${referenceParts.length} image(s) are the enrolled staff member's registered face reference photo(s).`,
    `The final image is the live camera photo just captured for attendance.`,
    ``,
    `STRICT COMPARISON RULES:`,
    `1. Focus ONLY on permanent facial identity traits: eye shape and spacing, eyebrow structure, nose bridge and nostril shape, lip/mouth proportions, cheekbone and jawline contour, chin shape, and overall facial bone structure.`,
    `2. COMPLETELY IGNORE changes in:`,
    `   - Position, pose, head tilt/turn, camera angle, framing, distance, or facial expression.`,
    `   - Place, room, wall, indoor vs outdoor background, or surroundings.`,
    `   - Dress, shirt, uniform, saree, jacket, scarf, hairstyle, or accessories like glasses.`,
    `   - Weather, daylight vs night, indoor bulb vs sunlight, shadows, brightness, or color tint.`,
    `3. Check that the final live photo shows a real, unobstructed human face.`,
    `4. Set samePerson=true ONLY if the person's face in the live photo belongs to the SAME individual as the registered staff photo(s), even if their clothes, place, lighting, or pose completely changed.`,
    `5. Set samePerson=false if the face belongs to a different person (even if wearing similar clothes or standing in the same room) or if no clear human face is visible.`,
  ].join("\n");

  const parts = [...referenceParts, candidatePart, { text: promptText }];

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: { parts },
        config: {
          systemInstruction:
            "You are a biometric face-identity verifier. Compare only facial identity between photos and strictly ignore clothing, background/place, lighting/weather, and head pose/position.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              faceDetected: {
                type: Type.BOOLEAN,
                description: "True if a clear real human face is visible in the live capture.",
              },
              samePerson: {
                type: Type.BOOLEAN,
                description:
                  "True if the live face belongs to the exact same human individual as the registered face(s), regardless of dress, place, pose, or lighting.",
              },
              confidencePct: {
                type: Type.INTEGER,
                description: "Identity match confidence from 0 to 100 based strictly on facial features.",
              },
              reason: {
                type: Type.STRING,
                description:
                  "One short plain-English sentence explaining the facial identity match or mismatch.",
              },
            },
            required: ["faceDetected", "samePerson", "confidencePct", "reason"],
          },
        },
      });
    } catch (err) {
      lastError = err;
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 450));
      }
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "6mb" }));

  app.get("/api/portal-state", (_req, res) => {
    const stored = loadPortalStateFromDisk();
    if (!stored) {
      res.json({ updatedAt: 0, state: null });
      return;
    }
    res.json(stored);
  });

  app.put("/api/portal-state", (req, res) => {
    const body = req.body as { updatedAt?: unknown; state?: unknown };
    if (
      !body ||
      typeof body !== "object" ||
      typeof body.updatedAt !== "number" ||
      !Number.isFinite(body.updatedAt) ||
      body.updatedAt < 0 ||
      !body.state ||
      typeof body.state !== "object" ||
      Array.isArray(body.state)
    ) {
      res.status(400).json({ error: "Invalid portal state payload." });
      return;
    }

    const current = loadPortalStateFromDisk();
    if (current && body.updatedAt < current.updatedAt) {
      res.json(current);
      return;
    }

    const nextEnvelope: StoredPortalEnvelope = {
      updatedAt: body.updatedAt,
      state: body.state as Record<string, unknown>,
    };
    savePortalStateToDisk(nextEnvelope);
    res.json({ ok: true, updatedAt: nextEnvelope.updatedAt });
  });

  app.post("/api/verify-face", async (req, res) => {
    try {
      const body = req.body as {
        registeredFaces?: unknown;
        candidateFace?: unknown;
      };

      if (!Array.isArray(body?.registeredFaces) || body.registeredFaces.length === 0) {
        res.status(400).json({ error: "Registered face reference image is required." });
        return;
      }

      const referenceParts = body.registeredFaces
        .slice(0, 3)
        .map((img) => parseImageDataUrl(img))
        .filter((part): part is ParsedImagePart => part !== null);

      const candidatePart = parseImageDataUrl(body?.candidateFace);

      if (referenceParts.length === 0 || !candidatePart) {
        res.status(400).json({ error: "Invalid face image format provided." });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "Face verification API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const response = await verifyWithRetry(ai, referenceParts, candidatePart);
      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText) as {
        faceDetected?: boolean;
        samePerson?: boolean;
        confidencePct?: number;
        reason?: string;
      };

      const faceDetected = Boolean(parsed.faceDetected);
      const scorePct = Math.round(
        Math.max(0, Math.min(99, Number(parsed.confidencePct) || 0)),
      );
      const samePerson = Boolean(parsed.samePerson) && faceDetected && scorePct >= 65;

      const reason =
        typeof parsed.reason === "string" && parsed.reason.trim().length > 0
          ? parsed.reason.trim()
          : samePerson
            ? `Registered staff face verified (${scorePct}% identity match).`
            : !faceDetected
              ? "No clear human face detected in the live photo."
              : `Invalid face (${scorePct}% match). Live face does not match the registered staff member.`;

      res.json({
        valid: samePerson,
        faceDetected,
        scorePct,
        reason,
      });
    } catch (err) {
      const status =
        typeof (err as { status?: unknown })?.status === "number"
          ? (err as { status: number }).status
          : 500;
      const message =
        status === 403 || status === 400
          ? "Face verification key error. Please check GEMINI_API_KEY in Settings > Secrets."
          : status === 429
            ? "Face verification is temporarily busy. Please try again in a moment."
            : "Unable to verify live face right now. Please try again.";
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Application build not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
