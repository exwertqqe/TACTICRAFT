-- CreateTable
CREATE TABLE "_ProductCompatibility" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_ProductCompatibility_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_ProductCompatibility_B_index" ON "_ProductCompatibility"("B");

-- AddForeignKey
ALTER TABLE "_ProductCompatibility" ADD CONSTRAINT "_ProductCompatibility_A_fkey" FOREIGN KEY ("A") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ProductCompatibility" ADD CONSTRAINT "_ProductCompatibility_B_fkey" FOREIGN KEY ("B") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
