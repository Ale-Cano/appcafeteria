import { Controller, Get, Post, Body, Param, Patch, Delete } from '@nestjs/common';
import { TablesService } from './tables.service';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';

@Controller('tables')
export class TablesController {
  constructor(private readonly service: TablesService) {}

  @Post() create(@Body() dto: CreateTableDto) { return this.service.create(dto); }
  @Get() findAll() { return this.service.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(Number(id)); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateTableDto) { return this.service.update(Number(id), dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.service.remove(Number(id)); }
}

