import { Injectable, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';

// REST Countries dio de baja las versiones 1 a 4 de su API.
// La versión 5 exige una clave (plan gratuito: 1.000 consultas al mes) y
// cambió la forma de los datos, así que aquí se adapta a la forma que usa el frontend.
const API_URL = 'https://api.restcountries.com/countries/v5';
const FIELDS =
  'names.common,capitals,region,population,flag.url_png,flag.url_svg';
const PAGE_SIZE = 100; // máximo permitido en el plan gratuito
const CACHE_MS = 24 * 60 * 60 * 1000; // los términos permiten guardar los datos hasta 3 días

export interface Country {
  name: string;
  capital: string;
  region: string;
  population: number;
  flag: string;
}

// Forma (parcial) de la respuesta de REST Countries v5
interface V5Capital {
  name?: string;
  attributes?: { primary?: boolean };
}
interface V5Country {
  names?: { common?: string };
  capitals?: V5Capital[];
  region?: string;
  population?: number;
  flag?: { url_png?: string; url_svg?: string };
}
interface V5Response {
  data?: { objects?: V5Country[]; meta?: { more?: boolean } };
}

@Injectable()
export class CountriesService {
  private cache: { at: number; data: Country[] } | null = null;

  private async fetchAll(): Promise<Country[]> {
    if (this.cache && Date.now() - this.cache.at < CACHE_MS) {
      return this.cache.data;
    }

    const apiKey = process.env.REST_COUNTRIES_API_KEY;
    if (!apiKey) {
      throw new Error(
        'Falta REST_COUNTRIES_API_KEY. Crea una clave gratuita en https://restcountries.com/sign-up y ponla en el archivo .env',
      );
    }

    const raw: V5Country[] = [];
    let offset = 0;
    let more = true;
    while (more) {
      const response = await axios.get<V5Response>(API_URL, {
        params: { limit: PAGE_SIZE, offset, response_fields: FIELDS },
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      const objects = response.data?.data?.objects;
      if (!Array.isArray(objects)) {
        throw new Error('Respuesta inesperada de REST Countries');
      }
      raw.push(...objects);
      more = Boolean(response.data?.data?.meta?.more) && objects.length > 0;
      offset += PAGE_SIZE;
    }

    const data = raw.map((country): Country => {
      const capitals = Array.isArray(country.capitals) ? country.capitals : [];
      const capital =
        capitals.find((c) => c?.attributes?.primary) ?? capitals[0];
      return {
        name: country?.names?.common ?? '',
        capital: capital?.name ?? '',
        region: country?.region ?? '',
        population: country?.population ?? 0,
        flag: country?.flag?.url_png ?? country?.flag?.url_svg ?? '',
      };
    });

    this.cache = { at: Date.now(), data };
    return data;
  }

  async findAll(options?: { region?: string; sort?: string; name?: string }) {
    try {
      let transformed = [...(await this.fetchAll())];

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
      console.error(
        'Error fetching countries:',
        error instanceof Error ? error.message : error,
      );
      throw new InternalServerErrorException('Failed to fetch countries');
    }
  }
}
