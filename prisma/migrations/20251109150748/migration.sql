-- CreateEnum
CREATE TYPE "AnalysisStatus" AS ENUM ('pending', 'processing', 'completed', 'failed');

-- AlterTable
ALTER TABLE "Analysis" ADD COLUMN     "errorMessage" TEXT,
ADD COLUMN     "finishedAt" TIMESTAMP(3),
ADD COLUMN     "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "status" "AnalysisStatus" NOT NULL DEFAULT 'processing',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "top5" DROP NOT NULL,
ALTER COLUMN "plan" DROP NOT NULL,
ALTER COLUMN "diagnose" DROP NOT NULL,
ALTER COLUMN "impact" DROP NOT NULL,
ALTER COLUMN "finance" DROP NOT NULL;
