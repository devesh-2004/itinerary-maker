import express from "express";
import mongoose from "mongoose";
import rateLimit from "express-rate-limit";
import Trip from "../models/Trip.js";
import { requireAuth, optionalAuth } from "../middleware/auth.js";
import { generateItinerary, regenerateSingleDay } from "../services/geminiService.js";

const router = express.Router();

const ALLOWED_BUDGETS = new Set(["Budget", "Mid-Range", "Luxury"]);
const ALLOWED_PACES = new Set(["Relaxed", "Balanced", "Packed"]);
const ALLOWED_GROUPS = new Set(["Solo", "Couple", "Family", "Friends"]);

const SUMMARY_FIELDS =
  "title summary destination days startDate budgetTier pace groupType interests currency isPublic estimatedTotalBudget createdAt updatedAt";

const generateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many itinerary generation requests, please try again shortly." },
});

router.post("/generate", requireAuth, generateLimiter, async (req, res, next) => {
  try {
    const destination = String(req.body?.destination || "").trim();
    const days = Number(req.body?.days);
    const customTitle = String(req.body?.title || "").trim();
    const startDateRaw = req.body?.startDate;
    const budgetTier = ALLOWED_BUDGETS.has(req.body?.budgetTier) ? req.body.budgetTier : "Mid-Range";
    const pace = ALLOWED_PACES.has(req.body?.pace) ? req.body.pace : "Balanced";
    const groupType = ALLOWED_GROUPS.has(req.body?.groupType) ? req.body.groupType : "Solo";
    const currency = "INR";
    const isPublic = Boolean(req.body?.isPublic);
    const interests = Array.isArray(req.body?.interests)
      ? req.body.interests.map((item) => String(item).trim()).filter(Boolean).slice(0, 12)
      : [];

    if (!destination || destination.length > 120) {
      return res.status(400).json({ message: "Please provide a valid destination (1-120 characters)" });
    }

    if (!Number.isInteger(days) || days < 1 || days > 14) {
      return res.status(400).json({ message: "Trip duration must be an integer between 1 and 14 days" });
    }

    let startDate;
    if (startDateRaw) {
      const parsedDate = new Date(startDateRaw);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: "Invalid startDate format" });
      }
      startDate = parsedDate;
    }

    const generated = await generateItinerary({
      destination,
      days,
      budgetTier,
      pace,
      groupType,
      interests,
      currency,
    });

    const trip = await Trip.create({
      userId: req.user._id,
      title: customTitle || generated.title,
      summary: generated.summary,
      destination,
      days,
      ...(startDate ? { startDate } : {}),
      budgetTier,
      pace,
      groupType,
      interests,
      currency,
      isPublic,
      itinerary: generated.itinerary,
      hotels: generated.hotels,
      travelTips: generated.travelTips,
      estimatedTotalBudget: generated.estimatedTotalBudget,
    });

    res.status(201).json({ trip });
  } catch (error) {
    next(error);
  }
});

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const trips = await Trip.find({ userId: req.user._id })
      .select(SUMMARY_FIELDS)
      .sort({ createdAt: -1 });
    res.json({ trips });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", optionalAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const trip = await Trip.findById(id);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const isOwner = Boolean(req.user && trip.userId.equals(req.user._id));
    if (!trip.isPublic && !isOwner) {
      return res.status(req.user ? 403 : 401).json({
        message: req.user ? "You do not have access to this trip" : "Authentication required",
      });
    }

    res.json({ trip });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/share", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const trip = await Trip.findById(id);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    if (!trip.userId.equals(req.user._id)) {
      return res.status(403).json({ message: "You do not have permission to modify this trip" });
    }

    trip.isPublic = typeof req.body?.isPublic === "boolean" ? req.body.isPublic : !trip.isPublic;
    await trip.save();

    res.json({
      tripId: trip._id,
      isPublic: trip.isPublic,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/days/:dayNumber/regenerate", requireAuth, generateLimiter, async (req, res, next) => {
  try {
    const { id, dayNumber } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const targetDayNum = Number(dayNumber);
    const trip = await Trip.findById(id);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    if (!trip.userId.equals(req.user._id)) {
      return res.status(403).json({ message: "You do not have permission to modify this trip" });
    }

    if (!Number.isInteger(targetDayNum) || targetDayNum < 1 || targetDayNum > trip.days) {
      return res.status(400).json({ message: `Day number must be an integer between 1 and ${trip.days}` });
    }

    const dayIndex = trip.itinerary.findIndex((item) => item.day === targetDayNum);
    const currentDay = dayIndex >= 0 ? trip.itinerary[dayIndex] : null;
    const otherStops = trip.itinerary
      .filter((item) => item.day !== targetDayNum)
      .flatMap((item) => item.stops || []);

    const userNote = typeof req.body?.userNote === "string" ? req.body.userNote.trim().slice(0, 300) : "";

    const regeneratedDay = await regenerateSingleDay({
      destination: trip.destination,
      dayNumber: targetDayNum,
      theme: currentDay?.theme || "",
      existingStops: otherStops,
      budgetTier: trip.budgetTier,
      pace: trip.pace,
      interests: trip.interests,
      currency: trip.currency,
      userNote,
    });

    const previousDayCost = currentDay?.estimatedDayCost || 0;
    if (dayIndex >= 0) {
      trip.itinerary.set(dayIndex, regeneratedDay);
    } else {
      trip.itinerary.push(regeneratedDay);
      trip.itinerary.sort((a, b) => a.day - b.day);
    }
    trip.markModified("itinerary");

    const delta = regeneratedDay.estimatedDayCost - previousDayCost;
    trip.estimatedTotalBudget = Math.max(0, Math.round((trip.estimatedTotalBudget || 0) + delta));

    await trip.save();

    res.json({ trip });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const trip = await Trip.findById(id);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    if (!trip.userId.equals(req.user._id)) {
      return res.status(403).json({ message: "You do not have permission to delete this trip" });
    }

    await trip.deleteOne();
    res.json({ message: "Trip deleted" });
  } catch (error) {
    next(error);
  }
});

export default router;
