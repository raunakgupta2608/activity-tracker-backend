// import {
//   Field,
//   Float,
//   Int,
//   ObjectType,
// } from '@nestjs/graphql';

// @ObjectType()
// export class DailyScore {
//   @Field()
//   date: string;

//   @Field(() => Int)
//   score: number;
// }

// @ObjectType()
// export class ActivityRanking {
//   @Field()
//   activity: string;

//   @Field(() => Int)
//   score: number;

//   @Field()
//   rating: string;

//   @Field()
//   bestDay: string;

//   @Field(() => [DailyScore])
//   dailyScores: DailyScore[];
// }

// @ObjectType()
// export class CityForecast {
//   @Field()
//   city: string;

//   @Field()
//   country: string;

//   @Field(() => Float)
//   latitude: number;

//   @Field(() => Float)
//   longitude: number;

//   @Field(() => [ActivityRanking])
//   rankings: ActivityRanking[];
// }
