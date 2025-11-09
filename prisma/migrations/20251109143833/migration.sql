-- CreateTable
CREATE TABLE "Analysis" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "schoolName" TEXT NOT NULL,
    "municipality" TEXT,
    "state" TEXT,
    "targetRow" JSONB NOT NULL,
    "top5" JSONB NOT NULL,
    "plan" JSONB NOT NULL,
    "diagnose" JSONB NOT NULL,
    "impact" JSONB NOT NULL,
    "finance" JSONB NOT NULL,

    CONSTRAINT "Analysis_pkey" PRIMARY KEY ("id")
);
