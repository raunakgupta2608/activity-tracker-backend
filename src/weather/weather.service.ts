import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WeatherService {
  constructor(
    private readonly http: HttpService,
  ) {}

  async getForecast(
    latitude: number,
    longitude: number,
  ) {
    const url =
      'https://api.open-meteo.com/v1/forecast';

    const response = await firstValueFrom(
      this.http.get(url, {
        params: {
          latitude,
          longitude,

          daily: [
            'temperature_2m_max',
            'temperature_2m_min',
            'precipitation_sum',
            'snowfall_sum',
            'sunshine_duration',
            'wind_speed_10m_max',
            'precipitation_probability_max',
          ].join(','),

          forecast_days: 7,

          timezone: 'auto',
        },
      }),
    );

    return response.data.daily;
  }
}