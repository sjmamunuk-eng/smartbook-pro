-- CreateIndex
CREATE INDEX "AppointmentSlot_serviceId_idx" ON "AppointmentSlot"("serviceId");

-- CreateIndex
CREATE INDEX "Service_isActive_idx" ON "Service"("isActive");

-- CreateIndex
CREATE INDEX "User_isActive_idx" ON "User"("isActive");
