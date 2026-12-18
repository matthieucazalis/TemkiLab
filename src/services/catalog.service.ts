import { prisma } from "@/lib/prisma";

// lecture du catalogue (seule couche vers Prisma)
const profileSelect = {
  id: true,
  name: true,
  sensorType: true,
  cropFactor: true,
  nativeRatio: true,
  unlockedRatios: true,
  hasStabilization: true,
  stabilizationStops: true,
} as const;

const lensSelect = {
  id: true,
  brand: true,
  model: true,
  type: true,
  focalMin: true,
  focalMax: true,
  maxAperture: true,
  coverage: true,
} as const;

// du plus petit au plus grand capteur
export async function listCameraProfiles() {
  return prisma.cameraProfile.findMany({
    select: profileSelect,
    orderBy: [{ cropFactor: "desc" }, { name: "asc" }],
  });
}

// objectifs triés par marque puis focale
export async function listLenses() {
  return prisma.lens.findMany({
    select: lensSelect,
    orderBy: [{ brand: "asc" }, { focalMin: "asc" }, { model: "asc" }],
  });
}
