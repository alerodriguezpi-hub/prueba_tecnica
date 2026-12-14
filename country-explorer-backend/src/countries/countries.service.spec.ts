import { Test, TestingModule } from '@nestjs/testing';
import { InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';
import { CountriesService } from './countries.service';

jest.mock('axios');
const mockedGet = axios.get as jest.Mock;

const page = (objects: any[], more: boolean) => ({
  data: { data: { objects, meta: { more } } },
});

const v5 = (
  name: string,
  region: string,
  population: number,
  capitals: any[] = [],
) => ({
  names: { common: name },
  capitals,
  region,
  population,
  flag: {
    url_png: `https://flags.example/${name}.png`,
    url_svg: `https://flags.example/${name}.svg`,
  },
});

describe('CountriesService', () => {
  let service: CountriesService;
  const OLD_ENV = process.env.REST_COUNTRIES_API_KEY;

  beforeEach(async () => {
    process.env.REST_COUNTRIES_API_KEY = 'test-key';
    mockedGet.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [CountriesService],
    }).compile();
    service = module.get<CountriesService>(CountriesService);
  });

  afterAll(() => {
    process.env.REST_COUNTRIES_API_KEY = OLD_ENV;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('maps v5 objects to the shape the frontend uses and uses the primary capital', async () => {
    mockedGet.mockResolvedValueOnce(
      page(
        [
          v5('Bolivia', 'Americas', 12000000, [
            { name: 'La Paz', attributes: { primary: false } },
            { name: 'Sucre', attributes: { primary: true } },
          ]),
          v5('Antarctica', 'Antarctic', 1000),
        ],
        false,
      ),
    );

    const result = await service.findAll();

    expect(result).toEqual([
      {
        name: 'Bolivia',
        capital: 'Sucre',
        region: 'Americas',
        population: 12000000,
        flag: 'https://flags.example/Bolivia.png',
      },
      {
        name: 'Antarctica',
        capital: '',
        region: 'Antarctic',
        population: 1000,
        flag: 'https://flags.example/Antarctica.png',
      },
    ]);
    expect(mockedGet).toHaveBeenCalledWith(
      'https://api.restcountries.com/countries/v5',
      expect.objectContaining({
        headers: { Authorization: 'Bearer test-key' },
      }),
    );
  });

  it('follows pagination until meta.more is false', async () => {
    mockedGet
      .mockResolvedValueOnce(page([v5('A', 'Europe', 1)], true))
      .mockResolvedValueOnce(page([v5('B', 'Asia', 2)], false));

    const result = await service.findAll();

    expect(result.map((c) => c.name)).toEqual(['A', 'B']);
    expect(mockedGet).toHaveBeenCalledTimes(2);
    expect(mockedGet.mock.calls[1][1].params.offset).toBe(100);
  });

  it('caches the list so filters and sorting do not call the API again', async () => {
    mockedGet.mockResolvedValueOnce(
      page(
        [
          v5('Chile', 'Americas', 19),
          v5('Spain', 'Europe', 48),
          v5('Peru', 'Americas', 34),
        ],
        false,
      ),
    );

    const americas = await service.findAll({
      region: 'americas',
      sort: 'populationDesc',
    });
    const search = await service.findAll({ name: 'sp' });

    expect(americas.map((c) => c.name)).toEqual(['Peru', 'Chile']);
    expect(search.map((c) => c.name)).toEqual(['Spain']);
    expect(mockedGet).toHaveBeenCalledTimes(1);
  });

  it('fails with a 500 when the API key is missing', async () => {
    delete process.env.REST_COUNTRIES_API_KEY;
    await expect(service.findAll()).rejects.toBeInstanceOf(
      InternalServerErrorException,
    );
    expect(mockedGet).not.toHaveBeenCalled();
  });

  it('fails with a 500 when the API answers with an unexpected shape', async () => {
    mockedGet.mockResolvedValueOnce({ data: { success: false, data: null } });
    await expect(service.findAll()).rejects.toBeInstanceOf(
      InternalServerErrorException,
    );
  });
});
