import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateSimulationDto } from './create-simulation.dto';

export class CompareSimulationsDto {
  @ApiProperty({ type: [CreateSimulationDto] })
  @ValidateNested({ each: true })
  @Type(() => CreateSimulationDto)
  @ArrayMinSize(2)
  scenarios!: CreateSimulationDto[];
}
