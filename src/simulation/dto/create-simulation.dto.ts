import { IsNumber, Min, IsIn, IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSimulationDto {
  @IsNotEmpty() title: string;
  @ApiProperty({ example: 10000 }) @IsNumber() @Min(1) initialAmount: number;
  @ApiProperty({ example: 10 }) @IsNumber() @Min(1) durationYears: number;
  @ApiProperty({ enum: ['stocks', 'bonds', 'etf'] })
  @IsString()
  @IsIn(['stocks', 'bonds', 'etf'])
  investmentType: string;
  @ApiProperty({ enum: ['low', 'medium', 'high'] })
  @IsString()
  @IsIn(['low', 'medium', 'high'])
  riskProfile: string;
}
