import { Body, Controller, Header, Post, Res } from "@nestjs/common";
import type { Response } from "express";
import { ExportService } from "../modules/export/export.service";
import { ExportDto } from "./dto";

@Controller()
export class ExportController {
  constructor(private readonly exports: ExportService) {}

  @Post("generate-pdf")
  @Header("Content-Type", "application/pdf")
  async generatePdf(@Body() body: ExportDto, @Res() res: Response) {
    const buffer = await this.exports.pdf(body);
    res.setHeader("Content-Disposition", `attachment; filename="${body.plan.name}.pdf"`);
    res.send(buffer);
  }

  @Post("generate-png")
  @Header("Content-Type", "image/png")
  async generatePng(@Body() body: ExportDto, @Res() res: Response) {
    const buffer = await this.exports.png(body);
    res.setHeader("Content-Disposition", `attachment; filename="${body.plan.name}.png"`);
    res.send(buffer);
  }

  @Post("generate-dxf")
  @Header("Content-Type", "application/dxf")
  generateDxf(@Body() body: ExportDto, @Res() res: Response) {
    const buffer = this.exports.dxf(body);
    res.setHeader("Content-Disposition", `attachment; filename="${body.plan.name}.dxf"`);
    res.send(buffer);
  }
}
