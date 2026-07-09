import { IsArray, IsBoolean, IsIn, IsNumber, IsObject, IsOptional, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import type { Direction, PlanOption, PlotGeometry, Requirements } from "../shared/planning.types";

class PointDto {
  @IsNumber() x: number;
  @IsNumber() y: number;
}

class SetbacksDto {
  @IsNumber() front: number;
  @IsNumber() back: number;
  @IsNumber() left: number;
  @IsNumber() right: number;
}

export class PlotDto implements PlotGeometry {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PointDto)
  points: PointDto[];

  @IsArray()
  @IsNumber({}, { each: true })
  dimensions: number[];

  @IsNumber() area: number;
  @IsNumber() perimeter: number;
  @IsIn(["North", "South", "East", "West"]) facing: Direction;

  @IsObject()
  @ValidateNested()
  @Type(() => SetbacksDto)
  setbacks: SetbacksDto;
}

export class RequirementsDto implements Requirements {
  @IsNumber() bedrooms: number;
  @IsNumber() bathrooms: number;
  @IsIn(["Ground", "G+1", "G+2"]) floors: "Ground" | "G+1" | "G+2";
  @IsArray() extras: string[];
  @IsBoolean() vastu: boolean;
}

export class GeneratePlanDto {
  @ValidateNested()
  @Type(() => PlotDto)
  plot: PlotDto;

  @ValidateNested()
  @Type(() => RequirementsDto)
  requirements: RequirementsDto;

  @IsBoolean()
  @IsOptional()
  vastu?: boolean;
}

export class ExportDto {
  @IsObject() plan: PlanOption;
  @IsObject() plot: PlotGeometry;
  @IsObject() requirements: Requirements;
}
