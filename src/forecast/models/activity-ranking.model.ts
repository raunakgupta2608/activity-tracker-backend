import { ObjectType, Field, Float } from '@nestjs/graphql';

import { Activity } from '../../common/enums/activity.enum';

import { DayScore } from './day-score.model';

@ObjectType()
export class ActivityRanking {
  @Field(() => Activity)
  activity!: Activity;

  @Field(() => Float)
  score!: number;

  @Field()
  rating!: string;

  @Field()
  bestDay!: string;

  @Field({
    nullable: true,
  })
  weekSummary?: string;

  @Field(() => [DayScore])
  dailyScores!: DayScore[];
}
