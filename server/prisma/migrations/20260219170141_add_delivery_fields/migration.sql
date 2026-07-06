-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "city" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryMethod" TEXT NOT NULL DEFAULT 'nova_poshta_dept',
ADD COLUMN     "email" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "firstName" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "lastName" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "paymentMethod" TEXT NOT NULL DEFAULT 'card',
ADD COLUMN     "phone" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "warehouse" TEXT NOT NULL DEFAULT '';
