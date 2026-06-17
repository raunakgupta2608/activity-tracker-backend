import { Injectable } from '@nestjs/common';

import { SkiingScorer } from './scorers/skiing.scorer';
import { SurfingScorer } from './scorers/surfing.scorer';
import { OutdoorScorer } from './scorers/outdoor.scorer';

@Injectable()
export class RankingService {
  constructor(
    private skiing: SkiingScorer,
    private surfing: SurfingScorer,
    private outdoor: OutdoorScorer,
  ) {}

  calculateRankings(
    weather: any,
    marine: any,
  ) {
    const days = weather.time.map(
      (
        date: string,
        index: number,
      ) => {
        const skiing =
          this.skiing.score({
            snowfall:
              weather.snowfall_sum[
                index
              ],

            temperature:
              weather
                .temperature_2m_max[
                index
              ],

            precipitationProbability:
              weather
                .precipitation_probability_max[
                index
              ],

            wind:
              weather
                .wind_speed_10m_max[
                index
              ],
          });

        const surfing =
          this.surfing.score({
            waveHeight:
              marine
                ?.wave_height_max?.[
                index
              ] ?? 0,

            wind:
              weather
                .wind_speed_10m_max[
                index
              ],

            precipitationProbability:
              weather
                .precipitation_probability_max[
                index
              ],

            temperature:
              weather
                .temperature_2m_max[
                index
              ],
          });

        const outdoor =
          this.outdoor.score({
            sunshine:
              weather
                .sunshine_duration[
                index
              ] / 3600,

            precipitation:
              weather
                .precipitation_sum[
                index
              ],

            temperature:
              weather
                .temperature_2m_max[
                index
              ],

            wind:
              weather
                .wind_speed_10m_max[
                index
              ],
          });

        const indoor =
          Math.min(
            100,
            100 -
              outdoor +
              10,
          );

        return {
          date,

          skiing,
          surfing,
          outdoor,
          indoor,
        };
      },
    );

    return [
      this.buildActivity(
        'SKIING',
        days,
      ),

      this.buildActivity(
        'SURFING',
        days,
      ),

      this.buildActivity(
        'OUTDOOR',
        days,
      ),

      this.buildActivity(
        'INDOOR',
        days,
      ),
    ].sort(
      (
        a,
        b,
      ) =>
        b.score -
        a.score,
    );
  }

  private buildActivity(
    activity: string,
    days: any[],
  ) {
    const scores =
      days.map(
        (
          d,
        ) =>
          d[
            activity.toLowerCase()
          ],
      );

    const score =
      Math.round(
        scores.reduce(
          (
            a,
            b,
          ) => a + b,
          0,
        ) /
          scores.length,
      );

    const best =
      days.reduce(
        (
          prev,
          curr,
        ) =>
          curr[
            activity.toLowerCase()
          ] >
          prev[
            activity.toLowerCase()
          ]
            ? curr
            : prev,
      );

    return {
      activity,

      score,

      rating:
        score >= 80
          ? 'Excellent'
          : score >= 60
          ? 'Good'
          : score >= 40
          ? 'Fair'
          : 'Poor',

      bestDay:
        best.date,

      dailyScores:
        days.map(
          (
            d,
          ) => ({
            date:
              d.date,

            score:
              d[
                activity.toLowerCase()
              ],
          }),
        ),
    };
  }
}