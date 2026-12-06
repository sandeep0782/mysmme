import { Router } from "express";
import { createPartnerApplication } from "../controllers/partnerApplicationController";

const router = Router();

router.post("/", createPartnerApplication);

export default router;
