import { Controller, Get, Query } from '@nestjs/common';
import { CountriesService } from './countries.service';

@Controller('countries')
export class CountriesController {
  constructor(private readonly countriesService: CountriesService) {}

  @Get()
  async findAll(
    @Query('region') region?: string,
    @Query('sort') sort?: string,
    @Query('name') name?: string,
  ) {
    return this.countriesService.findAll({ region, sort, name, });
  }
}