import {
  Query,
  Resolver,
  Args,
} from '@nestjs/graphql';

import { ForecastService } from './forecast.service';
import { CityForecast } from './dto/city-forecast.output';

@Resolver()
export class ForecastResolver {
  constructor(
    private readonly forecastService: ForecastService,
  ) {}

  @Query(() => CityForecast, {
    name: 'cityForecast',
  })
  async cityForecast(
    @Args('city')
    city: string,
  ) {
    return this.forecastService.getCityForecast(
      city,
    );
  }
}
