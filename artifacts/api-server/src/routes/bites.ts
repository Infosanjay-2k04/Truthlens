import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { bitesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  CreateBiteBody,
  UpdateBiteBody,
  UpdateBiteParams,
  DeleteBiteParams,
  ListBitesQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bites", async (req, res) => {
  const query = ListBitesQueryParams.parse({ campaignId: req.query.campaignId ? Number(req.query.campaignId) : undefined });
  let rows;
  if (query.campaignId) {
    rows = await db.select().from(bitesTable).where(eq(bitesTable.campaignId, query.campaignId)).orderBy(bitesTable.createdAt);
  } else {
    rows = await db.select().from(bitesTable).orderBy(bitesTable.createdAt);
  }
  res.json(rows.map(b => ({ ...b, createdAt: b.createdAt.toISOString() })));
});

router.post("/bites", async (req, res) => {
  const body = CreateBiteBody.parse(req.body);
  const [bite] = await db.insert(bitesTable).values({
    campaignId: body.campaignId,
    title: body.title,
    body: body.body ?? null,
    mediaType: body.mediaType,
    mediaUrl: body.mediaUrl ?? null,
    status: body.status,
  }).returning();
  res.status(201).json({ ...bite, createdAt: bite.createdAt.toISOString() });
});

router.put("/bites/:id", async (req, res) => {
  const { id } = UpdateBiteParams.parse({ id: Number(req.params.id) });
  const body = UpdateBiteBody.parse(req.body);
  const [bite] = await db.update(bitesTable)
    .set({
      campaignId: body.campaignId,
      title: body.title,
      body: body.body ?? null,
      mediaType: body.mediaType,
      mediaUrl: body.mediaUrl ?? null,
      status: body.status,
    })
    .where(eq(bitesTable.id, id))
    .returning();
  if (!bite) {
    res.status(404).json({ error: "Bite not found" });
    return;
  }
  res.json({ ...bite, createdAt: bite.createdAt.toISOString() });
});

router.delete("/bites/:id", async (req, res) => {
  const { id } = DeleteBiteParams.parse({ id: Number(req.params.id) });
  await db.delete(bitesTable).where(eq(bitesTable.id, id));
  res.status(204).send();
});

export default router;
