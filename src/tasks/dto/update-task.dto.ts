import { IsEnum, IsOptional, IsString, IsUUID } from "class-validator";
import { TaskStatus } from "../task.entity";

/**
 * DTO for updating task fields selectively.
 */
export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  title?: string;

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

