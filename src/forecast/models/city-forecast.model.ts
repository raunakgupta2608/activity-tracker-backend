import { ObjectType, Field, Float } from '@nestjs/graphql';

import { ActivityRanking } from './activity-ranking.model';

@ObjectType()
export class CityForecastResult {
  @Field()
  city!: string;

  @Field()
  country!: string;

  @Field(() => Float)
  latitude!: number;

  @Field(() => Float)
  longitude!: number;

  @Field(() => [ActivityRanking])
  rankings!: ActivityRanking[];
}
