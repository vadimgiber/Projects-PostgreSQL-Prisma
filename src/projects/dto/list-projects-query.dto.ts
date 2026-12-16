import { Transform } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsUUID, Max, Min } from "class-validator";

const toNumber = ({ value }: { value: unknown }) => value === undefined ? undefined : Number(value);
export class ListProjectsQueryDto {
  @Transform(toNumber) @IsInt() @Min(1) @IsOptional()
  page = 1;
  @Transform(toNumber) @IsInt() @Min(1) @Max(100) @IsOptional()
  size = 10;
  @IsOptional() @IsIn(["ACTIVE", "COMPLETED", "ARCHIVED"])
  status?: "ACTIVE" | "COMPLETED" | "ARCHIVED";
  @IsOptional() @IsUUID()
  assigneeId?: string;
  @IsOptional() @IsIn(["createdAt", "updatedAt", "name"])
  sort: "createdAt" | "updatedAt" | "name" = "createdAt";
  @IsOptional() @IsIn(["asc", "desc"])
  order: "asc" | "desc" = "desc";
}