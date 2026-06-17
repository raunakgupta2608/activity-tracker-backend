import { ObjectType, Field, Float } from '@nestjs/graphql';

import { WeatherConditions } from './weather-conditions.model';

@ObjectType()
export class DayScore {
  @Field()
  date!: string;

  @Field(() => Float)
  score!: number;

  @Field(() => WeatherConditions, {
    nullable: true,
  })
  conditions?: WeatherConditions;
}
