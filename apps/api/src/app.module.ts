import { Module } from "@nestjs/common";
import { GeometryService } from "./modules/geometry/geometry.service";
import { RequirementService } from "./modules/requirements/requirement.service";
import { VastuService } from "./modules/vastu/vastu.service";
import { LayoutService } from "./modules/layout/layout.service";
import { ImageProcessingService } from "./modules/image-processing/image-processing.service";
import { ExportService } from "./modules/export/export.service";
import { PlansController } from "./plans/plans.controller";
import { UploadController } from "./plans/upload.controller";
import { ExportController } from "./plans/export.controller";

@Module({
  controllers: [PlansController, UploadController, ExportController],
  providers: [GeometryService, RequirementService, VastuService, LayoutService, ImageProcessingService, ExportService]
})
export class AppModule {}
