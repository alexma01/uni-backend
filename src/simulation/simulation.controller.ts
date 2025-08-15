import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SimulationService } from './simulation.service';
import { CreateSimulationDto } from './dto/create-simulation.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtUser } from 'src/common/types/jwt-user.interface';
import { Prisma } from '@prisma/client';
import { CompareSimulationsDto } from './dto/compare-simulations.dto';

@ApiTags('Simulations')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('simulations')
export class SimulationController {
  constructor(private sims: SimulationService) {}

  @Post()
  create(@Body() dto: CreateSimulationDto, @CurrentUser() user: JwtUser) {
    return this.sims.create(dto, user.userId);
  }

  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'q', required: false, description: 'Filtro per titolo' })
  @ApiQuery({
    name: 'sort',
    required: false,
    enum: ['createdAt', 'title', 'finalAmount'],
  })
  @ApiQuery({ name: 'order', required: false, enum: ['asc', 'desc'] })
  findAll(
    @CurrentUser() user: JwtUser,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('q') q?: string,
    @Query('sort')
    sort: keyof Prisma.SimulationOrderByWithRelationInput = 'createdAt',
    @Query('order') order: 'asc' | 'desc' = 'desc',
  ) {
    return this.sims.findAll(user.userId, +page, +limit, q, sort, order);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: JwtUser) {
    return this.sims.findOne(id, user.userId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: JwtUser) {
    return this.sims.remove(id, user.userId);
  }

  @Post('compare')
  compare(@Body() dto: CompareSimulationsDto) {
    return this.sims.compare(dto.scenarios);
  }

  @Post('preview')
  preview(@Body() dto: CreateSimulationDto) {
    return this.sims.compute(dto);
  }
}
