-- CreateTable
CREATE TABLE "PresetShare" (
    "id" TEXT NOT NULL,
    "presetId" TEXT NOT NULL,
    "recipientId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PresetShare_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PresetShare_recipientId_createdAt_idx" ON "PresetShare"("recipientId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PresetShare_presetId_recipientId_key" ON "PresetShare"("presetId", "recipientId");

-- AddForeignKey
ALTER TABLE "PresetShare" ADD CONSTRAINT "PresetShare_presetId_fkey" FOREIGN KEY ("presetId") REFERENCES "SimulationPreset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PresetShare" ADD CONSTRAINT "PresetShare_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
