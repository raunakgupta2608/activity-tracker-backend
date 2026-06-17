import { Injectable, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class GeocodingService {
  constructor(
    private readonly http: HttpService,
  ) {}

  async getCoordinates(city: string) {
    const url =
      'https://geocoding-api.open-meteo.com/v1/search';

    const response = await firstValueFrom(
      this.http.get(url, {
        params: {
          name: city,
          count: 1,
          language: 'en',
          format: 'json',
        },
      }),
    );

    const result = response.data?.results?.[0];

    if (!result) {
      throw new NotFoundException(
        `City not found: ${city}`,
      );
    }

    return {
      city: result.name,
      country: result.country,
      latitude: result.latitude,
      longitude: result.longitude,
    };
  }
}