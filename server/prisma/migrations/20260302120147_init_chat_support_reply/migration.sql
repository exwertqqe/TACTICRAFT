-- AlterTable
ALTER TABLE "SupportMessage" ADD COLUMN     "sessionId" TEXT;

-- CreateTable
CREATE TABLE "SupportReply" (
    "id" SERIAL NOT NULL,
    "message" TEXT NOT NULL,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "supportMessageId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupportReply_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "SupportReply" ADD CONSTRAINT "SupportReply_supportMessageId_fkey" FOREIGN KEY ("supportMessageId") REFERENCES "SupportMessage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
