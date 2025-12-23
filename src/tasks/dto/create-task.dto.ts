import { IsEnum, IsOptional, IsString, IsUUID } from "class-validator";
import { TaskStatus } from "../task.entity";

/**
 * DTO for creating a task with required title and optional metadata.
 */
export class CreateTaskDto {
  @IsString()
  title: string = "";

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsUUID()
  assigneeId?: string;
}

