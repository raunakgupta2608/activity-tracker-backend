import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

import { ForecastResolver } from './forecast.resolver';
import { ForecastService } from './forecast.service';

import { GeocodingService } from '../geocoding/geocoding.service';

import { WeatherService } from '../weather/weather.service';
import { MarineService } from '../weather/marine.service';

import { RankingService } from '../ranking/ranking.service';

import { SkiingScorer } from '../ranking/scorers/skiing.scorer';
import { SurfingScorer } from '../ranking/scorers/surfing.scorer';
import { OutdoorScorer } from '../ranking/scorers/outdoor.scorer';

@Module({
  imports: [
    HttpModule.register({
      timeout: 10000,
    }),
  ],

  providers: [
    ForecastResolver,
    ForecastService,

    GeocodingService,

    WeatherService,
    MarineService,

    RankingService,

    SkiingScorer,
    SurfingScorer,
    OutdoorScorer,
  ],
})
export class ForecastModule {}