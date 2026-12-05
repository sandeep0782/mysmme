import mongoose, { Schema } from "mongoose";

const heroBannerSchema = new Schema(
  {
    bannerType: {
      type: String,
      enum: ["dynamic", "imageOnly"],
      default: "dynamic",
      required: true,
    },
    bannerLink: { type: String, trim: true, default: "/sarees" },
    image: { type: String, required: true },
    imagePublicId: { type: String, required: true },
    eyebrow: { type: String, trim: true, maxlength: 120, default: "" },
    title: {
      type: String,
      trim: true,
      maxlength: 160,
      default: "",
      validate: {
        validator: function (this: { bannerType?: string }, value: string) {
          return (
            (this.bannerType ?? "dynamic") === "imageOnly" ||
            Boolean(value?.trim())
          );
        },
        message: "Title is required for dynamic banners",
      },
    },
    description: { type: String, trim: true, maxlength: 600, default: "" },
    primaryButtonText: { type: String, default: "Shop Sarees" },
    primaryButtonLink: { type: String, default: "/sarees" },
    secondaryButtonText: { type: String, default: "Shop New Arrivals" },
    secondaryButtonLink: { type: String, default: "/sarees" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

heroBannerSchema.index({ isActive: 1, order: 1 });

export default mongoose.models.HeroBanner ||
  mongoose.model("HeroBanner", heroBannerSchema);
