import { Injectable, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class CountriesService {
  async findAll(options?: { region?: string; sort?: string; name?: string }) {
    try {
      const response = await axios.get(
        'https://restcountries.com/v3.1/all?fields=name,capital,region,population,flags',
      );

      const countries = response.data as any[];

      let transformed = countries.map((country: any) => ({
        name: country?.name?.common ?? '',
        capital: Array.isArray(country?.capital) ? country.capital[0] : '',
        region: country?.region ?? '',
        population: country?.population ?? 0,
        flag: country?.flags?.png ?? country?.flags?.svg ?? '',
      }));

      if (options?.name) {
        const term = options.name.toLowerCase();
        transformed = transformed.filter((c) =>
          c.name.toLowerCase().includes(term),
        );
      }

      if (options?.region) {
        const regionLower = options.region.toLowerCase();
        transformed = transformed.filter(
          (c) => c.region.toLowerCase() === regionLower,
        );
      }

      if (options?.sort === 'populationAsc') {
        transformed = transformed.sort((a, b) => a.population - b.population);
      } else if (options?.sort === 'populationDesc') {
        transformed = transformed.sort((a, b) => b.population - a.population);
      } else if (options?.sort === 'nameAsc') {
        transformed = transformed.sort((a, b) => a.name.localeCompare(b.name));
      } else if (options?.sort === 'nameDesc') {
        transformed = transformed.sort((a, b) => b.name.localeCompare(a.name));
      }

      return transformed;
    } catch (error) {
      console.error('Error fetching countries:', error);
      throw new InternalServerErrorException('Failed to fetch countries');
    }
  }
}