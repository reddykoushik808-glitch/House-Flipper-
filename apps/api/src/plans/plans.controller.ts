import { Body, Controller, Post } from "@nestjs/common";
import { LayoutService } from "../modules/layout/layout.service";
import { GeneratePlanDto } from "./dto";

@Controller()
export class PlansController {
  constructor(private readonly layout: LayoutService) {}

  @Post("generate-plan")
  generatePlan(@Body() body: GeneratePlanDto) {
    return this.layout.generate(body.plot, { ...body.requirements, vastu: body.vastu ?? body.requirements.vastu });
  }
}
