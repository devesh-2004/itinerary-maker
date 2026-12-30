import { GoogleGenAI } from "@google/genai";

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

function getGeminiModel() {
  return (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
}

const stopSchema = {
  type: "OBJECT",
  properties: {
    timeSlot: { type: "STRING" },
    title: { type: "STRING" },
    description: { type: "STRING" },
    duration: { type: "STRING" },
    estimatedCost: { type: "NUMBER" },
    category: { type: "STRING" },
    transitTip: { type: "STRING" },
    mealRecommendation: { type: "STRING" },
  },
  required: [
    "timeSlot",
    "title",
    "description",
    "duration",
    "estimatedCost",
    "category",
    "transitTip",
    "mealRecommendation",
  ],
};

const daySchema = {
  type: "OBJECT",
  properties: {
    day: { type: "INTEGER" },
    theme: { type: "STRING" },
    estimatedDayCost: { type: "NUMBER" },
    stops: {
      type: "ARRAY",
      items: stopSchema,
    },
  },
  required: ["day", "theme", "estimatedDayCost", "stops"],
};

const fullItineraryResponseSchema = {
  type: "OBJECT",
  properties: {
    isIndiaDestination: { type: "BOOLEAN" },
    title: { type: "STRING" },
    summary: { type: "STRING" },
    estimatedTotalBudget: { type: "NUMBER" },
    hotels: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          area: { type: "STRING" },
          pricePerNight: { type: "NUMBER" },
          why: { type: "STRING" },
        },
        required: ["name", "area", "pricePerNight", "why"],
      },
    },
    travelTips: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    itinerary: {
      type: "ARRAY",
      items: daySchema,
    },
  },
  required: [
    "isIndiaDestination",
    "title",
    "summary",
    "estimatedTotalBudget",
    "hotels",
    "travelTips",
    "itinerary",
  ],
};

function createServiceError(message, statusCode = 502) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw createServiceError("GEMINI_API_KEY environment variable is not configured", 500);
  }
  return new GoogleGenAI({ apiKey });
}

function stripJsonFences(text) {
  const trimmed = String(text || "").trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

export function parseGeminiJson(rawText) {
  const cleaned = stripJsonFences(rawText);
  if (!cleaned) {
    throw createServiceError("AI returned an empty response. Please try again.", 502);
  }

  try {
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Expected JSON object");
    }
    return parsed;
  } catch {
    throw createServiceError("AI returned malformed itinerary data. Please try again.", 502);
  }
}

async function requestStructuredJson({ prompt, responseSchema }) {
  const ai = getGeminiClient();

  let response;
  try {
    response = await ai.models.generateContent({
      model: getGeminiModel(),
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema,
      },
    });
  } catch (error) {
    const err = createServiceError(
      error?.message ? `Gemini request failed: ${error.message}` : "Gemini API request failed",
      502
    );
    throw err;
  }

  return parseGeminiJson(response?.text);
}

function toPositiveNumber(value, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.round(num);
}

function normalizeStop(stop, index) {
  const defaultSlots = ["Morning", "Midday", "Afternoon", "Evening"];
  return {
    timeSlot: String(stop?.timeSlot || defaultSlots[index % defaultSlots.length]).trim(),
    title: String(stop?.title || "Local Highlight").trim(),
    description: String(stop?.description || "Explore this destination highlight.").trim(),
    duration: String(stop?.duration || "2 hours").trim(),
    estimatedCost: toPositiveNumber(stop?.estimatedCost, 0),
    category: String(stop?.category || "Sightseeing").trim(),
    transitTip: String(stop?.transitTip || "Walk or take local public transit.").trim(),
    mealRecommendation: String(stop?.mealRecommendation || "Try a nearby local eatery.").trim(),
  };
}

export function normalizeDayPlan(rawDay, dayNumber, fallbackTheme = "") {
  if (!rawDay || typeof rawDay !== "object" || !Array.isArray(rawDay.stops) || rawDay.stops.length === 0) {
    throw createServiceError(`AI returned invalid stops for Day ${dayNumber}. Please try again.`, 502);
  }

  const stops = rawDay.stops.map((stop, idx) => normalizeStop(stop, idx));
  const stopCostSum = stops.reduce((sum, s) => sum + s.estimatedCost, 0);
  const rawDayCost = toPositiveNumber(rawDay.estimatedDayCost, 0);

  return {
    day: dayNumber,
    theme: String(rawDay.theme || fallbackTheme || `Day ${dayNumber} Exploration`).trim(),
    estimatedDayCost: rawDayCost > 0 ? rawDayCost : stopCostSum,
    stops,
  };
}

function normalizeFullItinerary(raw, { destination, days }) {
  if (raw.isIndiaDestination === false) {
    throw createServiceError(
      "Only destinations within India are supported. Please enter a destination in India.",
      400
    );
  }

  if (!Array.isArray(raw.itinerary) || raw.itinerary.length === 0) {
    throw createServiceError("AI returned an incomplete itinerary without days. Please try again.", 502);
  }

  const itinerary = raw.itinerary
    .slice(0, days)
    .map((dayObj, index) => normalizeDayPlan(dayObj, index + 1));

  if (itinerary.length !== days) {
    throw createServiceError(
      `AI returned ${itinerary.length} day(s) instead of the requested ${days}. Please try again.`,
      502
    );
  }

  const hotels = Array.isArray(raw.hotels)
    ? raw.hotels.slice(0, 3).map((hotel) => ({
        name: String(hotel?.name || "Recommended Stay").trim(),
        area: String(hotel?.area || "City Center").trim(),
        pricePerNight: toPositiveNumber(hotel?.pricePerNight, 0),
        why: String(hotel?.why || "Convenient location matching your budget tier.").trim(),
      }))
    : [];

  const travelTips = Array.isArray(raw.travelTips)
    ? raw.travelTips.slice(0, 4).map((tip) => String(tip).trim()).filter(Boolean)
    : [];

  const daysTotal = itinerary.reduce((sum, d) => sum + d.estimatedDayCost, 0);
  const avgHotelNight = hotels.length
    ? hotels.reduce((sum, h) => sum + h.pricePerNight, 0) / hotels.length
    : 0;
  const fallbackBudget = Math.round(daysTotal + avgHotelNight * Math.max(1, days - 1));
  const rawTotal = toPositiveNumber(raw.estimatedTotalBudget, 0);

  return {
    title: String(raw.title || `${days}-Day ${destination} Itinerary`).trim(),
    summary: String(
      raw.summary ||
        `A tailored ${days}-day journey through ${destination} balancing top sights and local flavor.`
    ).trim(),
    estimatedTotalBudget: rawTotal > 0 ? rawTotal : fallbackBudget,
    hotels,
    travelTips,
    itinerary,
  };
}

/**
 * Generate a complete structured multi-day itinerary via Gemini.
 */
export async function generateItinerary({
  destination,
  days,
  budgetTier = "Mid-Range",
  pace = "Balanced",
  groupType = "Solo",
  interests = [],
  currency = "INR",
}) {
  const stopsGuide =
    pace === "Relaxed" ? "2 to 3 stops" : pace === "Packed" ? "4 to 5 stops" : "3 to 4 stops";

  const prompt = [
    `You are an India domestic travel planner. Only destinations within India are supported.`,
    `First verify whether "${destination}" is located within India. If it is outside India, set isIndiaDestination to false and return minimal placeholder values; otherwise set isIndiaDestination to true and plan a realistic, geographically clustered ${days}-day trip in India for ${destination}.`,
    `Traveler profile: ${groupType}, pace: ${pace} (${stopsGuide} per day), budget tier: ${budgetTier}.`,
    interests.length ? `Interests: ${interests.join(", ")}.` : "",
    `All monetary costs (estimatedTotalBudget, estimatedDayCost, estimatedCost, pricePerNight) must be realistic plain numbers in ${currency} (Indian Rupees).`,
    "Requirements:",
    "1. title: catchy trip title.",
    "2. summary: concise 2-sentence overview.",
    "3. hotels: exactly 3 realistic Indian hotels/homestays/resorts matching the budgetTier, each with name, area, pricePerNight in INR, and why.",
    "4. travelTips: exactly 4 practical local tips for India travel (UPI/cash, Metro/trains/autos, local etiquette, best visiting hours).",
    `5. itinerary: exactly ${days} day objects numbered 1 to ${days}, each with day, theme, estimatedDayCost, and stops.`,
    "6. Each stop must have timeSlot (e.g. Morning, Afternoon, Evening), title, description, duration, estimatedCost, category, transitTip (local Indian transit), and mealRecommendation (local Indian dining/street food).",
  ]
    .filter(Boolean)
    .join(" ");

  const raw = await requestStructuredJson({
    prompt,
    responseSchema: fullItineraryResponseSchema,
  });

  return normalizeFullItinerary(raw, { destination, days });
}

/**
 * Regenerate a single day of an existing itinerary while avoiding duplicate stops.
 */
export async function regenerateSingleDay({
  destination,
  dayNumber,
  theme,
  existingStops = [],
  budgetTier = "Mid-Range",
  pace = "Balanced",
  interests = [],
  currency = "INR",
  userNote = "",
}) {
  const stopsGuide =
    pace === "Relaxed" ? "2 to 3 stops" : pace === "Packed" ? "4 to 5 stops" : "3 to 4 stops";

  const avoidList = existingStops
    .map((stop) => (typeof stop === "string" ? stop : stop?.title))
    .filter(Boolean);

  const prompt = [
    `Regenerate Day ${dayNumber} of a domestic trip in India to ${destination}.`,
    theme ? `Previous theme was "${theme}" — choose a fresh, cohesive area or theme in ${destination}.` : "",
    `Pace: ${pace} (${stopsGuide}), budget tier: ${budgetTier}, all monetary costs in ${currency} (Indian Rupees).`,
    interests.length ? `Interests: ${interests.join(", ")}.` : "",
    userNote ? `Traveler request for this day: ${userNote}.` : "",
    avoidList.length
      ? `Do NOT repeat any of these places already scheduled on other days: ${avoidList.join(", ")}.`
      : "",
    "Return a single day object with day, theme, estimatedDayCost, and stops (timeSlot, title, description, duration, estimatedCost, category, transitTip, mealRecommendation).",
  ]
    .filter(Boolean)
    .join(" ");

  const rawDay = await requestStructuredJson({
    prompt,
    responseSchema: daySchema,
  });

  return normalizeDayPlan(rawDay, dayNumber, theme);
}
