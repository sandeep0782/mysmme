import mongoose, { Schema, Document } from "mongoose";

export interface IPartnerApplication extends Document {
  fullName: string;
  company?: string;
  email: string;
  mobile: string;
  website?: string;
  partnershipType: string;
  message: string;
  status: "new" | "reviewing" | "approved" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

const partnerApplicationSchema = new Schema<IPartnerApplication>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    company: { type: String, trim: true, maxlength: 150 },
    email: { type: String, required: true, lowercase: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    website: { type: String, trim: true, maxlength: 300 },
    partnershipType: {
      type: String,
      required: true,
      enum: [
        "creator",
        "technology",
        "strategic",
        "seller-growth",
        "marketing",
        "logistics",
        "other",
      ],
    },
    message: { type: String, required: true, maxlength: 3000 },
    status: {
      type: String,
      enum: ["new", "reviewing", "approved", "rejected"],
      default: "new",
    },
  },
  { timestamps: true },
);

export default mongoose.models.PartnerApplication ||
  mongoose.model<IPartnerApplication>(
    "PartnerApplication",
    partnerApplicationSchema,
  );
