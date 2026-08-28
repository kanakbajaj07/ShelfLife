import { Router } from "express";
import teamController from "../controllers/team.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";

const router = Router();

// Protect all team routes with authentication and Owner authorization
router.use(authenticate);
router.use(authorize(["Owner"]));

router.get("/", teamController.getTeamMembers);
router.post("/", teamController.addTeamMember);
router.put("/:id", teamController.updateTeamMember);
router.delete("/:id", teamController.removeTeamMember);

export default router;
