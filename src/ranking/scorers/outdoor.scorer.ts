import { Injectable } from '@nestjs/common';

@Injectable()
export class OutdoorScorer {
  score(day: {
    sunshine: number;
    precipitation: number;
    temperature: number;
    wind: number;
  }): number {
    const sunshine =
      Math.min(
        day.sunshine / 8,
        1,
      ) * 40;

    const rain =
      Math.max(
        0,
        30 - day.precipitation * 4,
      );

    const temperature =
      day.temperature >= 18 &&
      day.temperature <= 26
        ? 20
        : Math.max(
            0,
            20 -
              Math.abs(
                day.temperature -
                  22,
              ),
          );

    const wind =
      Math.max(
        0,
        10 - day.wind / 2,
      );

    return this.clamp(
      sunshine +
        rain +
        temperature +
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