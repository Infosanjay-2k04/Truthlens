import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { campaignsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  CreateCampaignBody,
  UpdateCampaignBody,
  GetCampaignParams,
  UpdateCampaignParams,
  DeleteCampaignParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/campaigns", async (_req, res) => {
  const campaigns = await db.select().from(campaignsTable).orderBy(campaignsTable.createdAt);
  res.json(campaigns.map(c => ({
    ...c,
    createdAt: c.createdAt.toISOString(),
  })));
});

router.post("/campaigns", async (req, res) => {
  const body = CreateCampaignBody.parse(req.body);
  const [campaign] = await db.insert(campaignsTable).values({
    name: body.name,
    description: body.description ?? null,
    status: body.status,
    targetUrl: body.targetUrl ?? null,
    budget: body.budget ?? null,
    startDate: body.startDate ?? null,
    endDate: body.endDate ?? null,
  }).returning();
  res.status(201).json({ ...campaign, createdAt: campaign.createdAt.toISOString() });
});

router.get("/campaigns/:id", async (req, res) => {
  const { id } = GetCampaignParams.parse({ id: Number(req.params.id) });
  const [campaign] = await db.select().from(campaignsTable).where(eq(campaignsTable.id, id));
  if (!campaign) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }
  res.json({ ...campaign, createdAt: campaign.createdAt.toISOString() });
});

router.put("/campaigns/:id", async (req, res) => {
  const { id } = UpdateCampaignParams.parse({ id: Number(req.params.id) });
  const body = UpdateCampaignBody.parse(req.body);
  const [campaign] = await db.update(campaignsTable)
    .set({
      name: body.name,
      description: body.description ?? null,
      status: body.status,
      targetUrl: body.targetUrl ?? null,
      budget: body.budget ?? null,
      startDate: body.startDate ?? null,
      endDate: body.endDate ?? null,
    })
    .where(eq(campaignsTable.id, id))
    .returning();
  if (!campaign) {
    res.status(404).json({ error: "Campaign not found" });
    return;
  }
  res.json({ ...campaign, createdAt: campaign.createdAt.toISOString() });
});

router.delete("/campaigns/:id", async (req, res) => {
  const { id } = DeleteCampaignParams.parse({ id: Number(req.params.id) });
  await db.delete(campaignsTable).where(eq(campaignsTable.id, id));
  res.status(204).send();
});

export default router;
