import { Injectable } from '@nestjs/common';

@Injectable()
export class SurfingScorer {
  score(day: {
    waveHeight: number;
    wind: number;
    precipitationProbability: number;
    temperature: number;
  }): number {
    if (!day.waveHeight) {
      return 5;
    }

    const wave =
      day.waveHeight >= 1.5 &&
      day.waveHeight <= 3
        ? 50
        : Math.max(
            0,
            50 -
              Math.abs(
                2 -
                  day.waveHeight,
              ) *
                25,
          );

    const wind =
      day.wind >= 10 &&
      day.wind <= 25
        ? 25
        : Math.max(
            0,
            25 -
              Math.abs(
                day.wind - 15,
              ),
          );

    const rain =
      Math.max(
        0,
        15 -
          day.precipitationProbability /
            4,
      );

    const temp =
      Math.min(
        day.temperature / 18,
        1,
      ) * 10;

    return this.clamp(
      wave +
        wind +
        rain +
        temp,
    );
  }

  private clamp(score: number) {
    return Math.max(
      0,
      Math.min(
        100,
        Math.round(score),
      ),
    );
  }
}