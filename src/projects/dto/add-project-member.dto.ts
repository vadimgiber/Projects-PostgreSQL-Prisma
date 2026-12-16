import { IsIn, IsUUID } from "class-validator";
export class AddProjectMemberDto {
  @IsUUID()
  userId!: string;
  @IsIn(["OWNER", "ASSIGNEE", "MEMBER"])
  role: "OWNER" | "ASSIGNEE" | "MEMBER" = "MEMBER";
}