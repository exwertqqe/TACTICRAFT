-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "isKit" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "_KitComponents" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_KitComponents_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_KitComponents_B_index" ON "_KitComponents"("B");

-- AddForeignKey
ALTER TABLE "_KitComponents" ADD CONSTRAINT "_KitComponents_A_fkey" FOREIGN KEY ("A") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_KitComponents" ADD CONSTRAINT "_KitComponents_B_fkey" FOREIGN KEY ("B") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
