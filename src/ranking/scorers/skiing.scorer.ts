import { Injectable } from '@nestjs/common';

@Injectable()
export class SkiingScorer {
  score(day: {
    snowfall: number;
    temperature: number;
    precipitationProbability: number;
    wind: number;
  }): number {
    const snow =
      Math.min(day.snowfall / 10, 1) * 45;

    const temp =
      day.temperature <= -2
        ? 30
        : Math.max(0, 30 - day.temperature);

    const precipitation =
      Math.max(
        0,
        15 - day.precipitationProbability / 3,
      );

    const wind =
      Math.max(
        0,
        10 - day.wind / 5,
      );

    return this.clamp(
      snow +
        temp +
        precipitation +
        wind,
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