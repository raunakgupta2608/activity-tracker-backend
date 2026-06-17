import { Injectable } from '@nestjs/common';

import { GeocodingService } from '../geocoding/geocoding.service';
import { WeatherService } from '../weather/weather.service';
import { MarineService } from '../weather/marine.service';

import { RankingService } from '../ranking/ranking.service';

@Injectable()
export class ForecastService {
  constructor(
    private readonly geocoding: GeocodingService,

    private readonly weather: WeatherService,

    private readonly marine: MarineService,

    private readonly ranking: RankingService,
  ) {}

  async getCityForecast(
    city: string,
  ) {
    // 1. Resolve city
    const location =
      await this.geocoding.getCoordinates(
        city,
      );

    // 2. Fetch weather + marine in parallel
    const [
      weatherData,
      marineData,
    ] =
      await Promise.all([
        this.weather.getForecast(
          location.latitude,
          location.longitude,
        ),

        this.marine.getMarineData(
          location.latitude,
          location.longitude,
        ),
      ]);

    // 3. Compute rankings
    const rankings =
      this.ranking.calculateRankings(
        weatherData,
        marineData,
      );

    // 4. GraphQL response
    return {
      city:
        location.city,

      country:
        location.country,

      latitude:
        location.latitude,

      longitude:
        location.longitude,

      rankings,
    };
  }
}