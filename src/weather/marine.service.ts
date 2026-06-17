import {
  Injectable,
  Logger,
} from '@nestjs/common';

import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class MarineService {
  private readonly logger =
    new Logger(MarineService.name);

  constructor(
    private readonly http: HttpService,
  ) {}

  async getMarineData(
    latitude: number,
    longitude: number,
  ) {
    try {
      const url =
        'https://marine-api.open-meteo.com/v1/marine';

      const response = await firstValueFrom(
        this.http.get(url, {
          params: {
            latitude,
            longitude,

            daily: [
              'wave_height_max',
              'wind_wave_height_max',
            ].join(','),

            timezone: 'auto',
          },
        }),
      );

      return (
        response.data?.daily ?? {
          wave_height_max: [],
          wind_wave_height_max: [],
        }
      );
    } catch (err) {
      this.logger.warn(
        'Marine data unavailable',
      );

      return {
        wave_height_max: [],
        wind_wave_height_max: [],
      };
    }
  }
}