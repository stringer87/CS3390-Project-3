import { Router } from "express";
import { db } from "../db.js";

const router = Router();

async function getStation(req, res) {
  const stations = await db.station.findMany({
    orderBy: { name: "asc" },
  });

  res.json(stations);
}

async function getStationById(req, res) {
  const stationId = Number(req.params.id);

  if (!Number.isInteger(stationId) || stationId <= 0) {
    return res.status(400).json({
      error: "Station Id must a positive integer",
    });
  }

  const station = await db.station.findUnique({
    where: { id: stationId },
  });

  if (!station) {
    return res.status(404).json({
      error: "Station not found",
    });
  }

  res.json(station);
}

async function addStation(req, res) {
  const { name, description, actionType, assetKey } = req.body ?? {};

  try {
    const station = await db.station.create({
      data: { name, description, actionType, assetKey },
    });
    return res.status(201).json(station);
  } catch (error) {
    console.error("Failed to add station", error.name);
    return res.status(500).json({
      error: "Failed to add station",
    });
  }
}

async function updateStation(req, res) {
  const stationId = Number(req.params.id);

  const { name, description, actionType, assetKey } = req.body ?? {};

  try {
    const existingStation = await db.station.findUnique({
      where: { id: stationId },
    });

    if (!existingStation) {
      return res.status(404).json({ error: "Station not found" });
    }

    const station = await db.station.update({
      where: { id: stationId },
      data: { name, description, actionType, assetKey },
    });

    return res.json(station);
  } catch (error) {
    console.error("Failed to update station", error.name);

    return res.status(500).json({
      error: "Failed to update station",
    });
  }
}

async function deleteStation(req, res) {
  const stationId = Number(req.params.id);

  try {
    const existingStation = await db.station.findUnique({
      where: { id: stationId },
    });

    if (!existingStation) {
      return res.status(404).json({ error: "Station not found" });
    }

    await db.station.delete({
      where: { id: stationId },
    });

    return res.status(204).send();
  } catch (error) {
    console.error("Failed to to delete station:", error.name);

    return res.status(500).json({
      error: "Failed to delete station",
    });
  }
}

router.get("/", getStation);
router.get("/:id", getStationById);

router.post("/", addStation);

router.patch("/:id", updateStation);

router.delete("/:id", deleteStation);

export default router;
