import { Controller, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { ImageProcessingService } from "../modules/image-processing/image-processing.service";

@Controller()
export class UploadController {
  constructor(private readonly imageProcessing: ImageProcessingService) {}

  @Post("upload-plot")
  @UseInterceptors(FileInterceptor("file", { storage: memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }))
  uploadPlot(@UploadedFile() file?: Express.Multer.File) {
    return this.imageProcessing.analyzePlot(file);
  }
}
