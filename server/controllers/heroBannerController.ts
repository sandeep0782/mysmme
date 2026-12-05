import { Request, Response } from "express";
import mongoose from "mongoose";
import sharp from "sharp";
import { v2 as cloudinary } from "cloudinary";

import HeroBanner from "../models/HeroBanner";
import { uploadFileToCloudinary } from "../config/cloudnaryConfig";
import { removeLocalFile } from "../config/removeFile";

type BannerType = "dynamic" | "imageOnly";

const fields = [
  "eyebrow",
  "title",
  "description",
  "primaryButtonText",
  "primaryButtonLink",
  "secondaryButtonText",
  "secondaryButtonLink",
  "bannerLink",
] as const;

const internalUrl = /^\/(?!\/)[a-zA-Z0-9/_?=&%#.-]*$/;

const cleanInput = (body: Record<string, unknown>) => {
  const result: Record<string, unknown> = {};

  if (body.bannerType !== undefined) {
    if (body.bannerType !== "dynamic" && body.bannerType !== "imageOnly") {
      throw new Error("Invalid bannerType");
    }
    result.bannerType = body.bannerType;
  }

  for (const field of fields) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== "string") {
        throw new Error(`Invalid ${field}`);
      }
      result[field] = (body[field] as string).trim();
    }
  }

  for (const field of [
    "primaryButtonLink",
    "secondaryButtonLink",
    "bannerLink",
  ]) {
    if (
      typeof result[field] === "string" &&
      !internalUrl.test(result[field] as string)
    ) {
      throw new Error(`${field} must be an internal URL`);
    }
  }

  if (body.order !== undefined) {
    const order = Number(body.order);
    if (!Number.isSafeInteger(order) || order < 0) {
      throw new Error("Invalid order");
    }
    result.order = order;
  }

  if (body.isActive !== undefined) {
    if (
      ![true, false, "true", "false"].includes(
        body.isActive as string | boolean,
      )
    ) {
      throw new Error("Invalid isActive");
    }
    result.isActive = body.isActive === true || body.isActive === "true";
  }

  return result;
};

const uploadBanner = async (file: Express.Multer.File) => {
  const compressedPath = `${file.path}-hero.webp`;
  try {
    await sharp(file.path)
      .rotate()
      .resize({
        width: 1920,
        height: 840,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toFile(compressedPath);

    const result = await uploadFileToCloudinary({
      ...file,
      path: compressedPath,
    });
    return { image: result.secure_url, imagePublicId: result.public_id };
  } finally {
    removeLocalFile(file.path);
    removeLocalFile(compressedPath);
  }
};

const deleteCloudinaryImage = async (publicId?: string) => {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });
};

export const getPublicBanners = async (_req: Request, res: Response) => {
  try {
    const banners = await HeroBanner.find({ isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    return res.json({ success: true, data: banners });
  } catch {
    return res
      .status(500)
      .json({ success: false, message: "Unable to fetch banners" });
  }
};

export const getAdminBanners = async (_req: Request, res: Response) => {
  try {
    const banners = await HeroBanner.find()
      .sort({ order: 1, createdAt: 1 })
      .lean();
    return res.json({ success: true, data: banners });
  } catch {
    return res
      .status(500)
      .json({ success: false, message: "Unable to fetch banners" });
  }
};

export const createBanner = async (req: Request, res: Response) => {
  let uploaded: { image: string; imagePublicId: string } | undefined;
  try {
    const input = cleanInput(req.body);
    const bannerType = (input.bannerType ?? "dynamic") as BannerType;

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Banner image is required" });
    }
    if (bannerType === "dynamic" && !input.title) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Title is required for dynamic banners",
        });
    }
    if (
      bannerType === "imageOnly" &&
      !internalUrl.test(String(input.bannerLink ?? "/sarees"))
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message: "A valid internal banner link is required",
        });
    }

    uploaded = await uploadBanner(req.file);
    const banner = await HeroBanner.create({
      ...input,
      bannerType,
      ...(bannerType === "imageOnly"
        ? { title: "", bannerLink: input.bannerLink ?? "/sarees" }
        : {}),
      ...uploaded,
    });
    return res.status(201).json({ success: true, data: banner });
  } catch (error) {
    if (uploaded)
      await deleteCloudinaryImage(uploaded.imagePublicId).catch(console.error);
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Create failed",
    });
  } finally {
    if (req.file) removeLocalFile(req.file.path);
  }
};

export const updateBanner = async (req: Request, res: Response) => {
  let uploaded: { image: string; imagePublicId: string } | undefined;
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid banner ID" });
    }

    const input = cleanInput(req.body);
    const banner = await HeroBanner.findById(req.params.id);
    if (!banner) {
      return res
        .status(404)
        .json({ success: false, message: "Banner not found" });
    }

    const bannerType = (input.bannerType ??
      banner.bannerType ??
      "dynamic") as BannerType;
    const title = input.title !== undefined ? input.title : banner.title;
    const bannerLink =
      input.bannerLink !== undefined
        ? input.bannerLink
        : (banner.bannerLink ?? "/sarees");

    if (bannerType === "dynamic" && (!title || !String(title).trim())) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Title is required for dynamic banners",
        });
    }
    if (bannerType === "imageOnly" && !internalUrl.test(String(bannerLink))) {
      return res
        .status(400)
        .json({
          success: false,
          message: "A valid internal banner link is required",
        });
    }

    const oldPublicId = banner.imagePublicId;
    if (req.file) uploaded = await uploadBanner(req.file);

    Object.assign(banner, input, uploaded || {}, { bannerType });
    if (bannerType === "imageOnly") {
      banner.title = "";
      banner.bannerLink = bannerLink;
    }
    await banner.save();

    if (uploaded && oldPublicId) {
      await deleteCloudinaryImage(oldPublicId).catch(console.error);
    }
    return res.json({ success: true, data: banner });
  } catch (error) {
    if (uploaded)
      await deleteCloudinaryImage(uploaded.imagePublicId).catch(console.error);
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Update failed",
    });
  } finally {
    if (req.file) removeLocalFile(req.file.path);
  }
};

export const deleteBanner = async (req: Request, res: Response) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid banner ID" });
    }
    const banner = await HeroBanner.findByIdAndDelete(req.params.id);
    if (!banner)
      return res
        .status(404)
        .json({ success: false, message: "Banner not found" });
    await deleteCloudinaryImage(banner.imagePublicId).catch(console.error);
    return res.json({ success: true, message: "Banner deleted" });
  } catch {
    return res.status(500).json({ success: false, message: "Delete failed" });
  }
};
