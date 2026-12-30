import mongoose from "mongoose";

const stopSchema = new mongoose.Schema(
  {
    timeSlot: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    estimatedCost: { type: Number, min: 0, default: 0 },
    category: { type: String, required: true, trim: true },
    transitTip: { type: String, trim: true, default: "" },
    mealRecommendation: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const dayItinerarySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 1 },
    theme: { type: String, required: true, trim: true },
    estimatedDayCost: { type: Number, min: 0, default: 0 },
    stops: { type: [stopSchema], default: [] },
  },
  { _id: false }
);

const hotelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    pricePerNight: { type: Number, min: 0, default: 0 },
    why: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Trip title is required"],
      trim: true,
      maxlength: 180,
    },
    summary: {
      type: String,
      trim: true,
      default: "",
    },
    destination: {
      type: String,
      required: [true, "Destination is required"],
      trim: true,
      maxlength: 120,
    },
    days: {
      type: Number,
      required: [true, "Trip duration is required"],
      min: 1,
      max: 14,
    },
    startDate: {
      type: Date,
    },
    budgetTier: {
      type: String,
      enum: ["Budget", "Mid-Range", "Luxury"],
      default: "Mid-Range",
    },
    pace: {
      type: String,
      enum: ["Relaxed", "Balanced", "Packed"],
      default: "Balanced",
    },
    groupType: {
      type: String,
      enum: ["Solo", "Couple", "Family", "Friends"],
      default: "Solo",
    },
    interests: {
      type: [String],
      default: [],
    },
    currency: {
      type: String,
      enum: ["INR", "USD"],
      default: "INR",
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    itinerary: {
      type: [dayItinerarySchema],
      default: [],
    },
    hotels: {
      type: [hotelSchema],
      default: [],
    },
    travelTips: {
      type: [String],
      default: [],
    },
    estimatedTotalBudget: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Trip = mongoose.models.Trip || mongoose.model("Trip", tripSchema);

export default Trip;
