import { Query, Resolver, Args } from '@nestjs/graphql';

import { ForecastService } from './forecast.service';
import { CityForecastResult } from './models/city-forecast.model';

@Resolver()
export class ForecastResolver {
  constructor(private readonly forecastService: ForecastService) {}

  @Query(() => CityForecastResult, {
    name: 'cityForecast',
  })
  async cityForecast(
    @Args('city')
    city: string,
  ): Promise<CityForecastResult> {
    return this.forecastService.getCityForecast(city);
  }
}
