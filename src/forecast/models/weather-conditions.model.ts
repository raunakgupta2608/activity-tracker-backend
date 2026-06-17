import { ObjectType, Field, Float } from '@nestjs/graphql';

@ObjectType()
export class WeatherConditions {
  @Field(() => Float)
  temperatureMax!: number;

  @Field(() => Float)
  temperatureMin!: number;

  @Field(() => Float)
  precipitationSum!: number;

  @Field(() => Float)
  snowfallSum!: number;

  @Field(() => Float)
  sunshineDuration!: number;

  @Field(() => Float)
  windSpeedMax!: number;

  @Field(() => Float)
  precipitationProbabilityMax!: number;

  @Field(() => Float, { nullable: true })
  waveHeightMax?: number;
}
