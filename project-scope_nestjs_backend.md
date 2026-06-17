# Weather Activity Ranker — Project Scope

## Overview

A full-stack web application that accepts a city or town name and returns a ranked
desirability score for four activities — **Skiing, Surfing, Outdoor Sightseeing, and
Indoor Sightseeing** — over the next 7 days, based on real-time weather forecast data.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Language | TypeScript (frontend + backend) |
| Frontend | React, Apollo Client |
| Backend | NestJS (`@nestjs/graphql`, `@nestjs/axios`) |
| API Layer | GraphQL (code-first via NestJS decorators) |
| HTTP Client | Axios via `HttpModule` (NestJS built-in) |
| Weather Data | Open-Meteo Forecast API (free, no API key) |
| Geocoding | Open-Meteo Geocoding API (free, no API key) |
| Marine Data | Open-Meteo Marine API (for surfing wave data) |

No database is required. The application is stateless — all data is fetched live from
Open-Meteo on each request and computed in memory.

### Why NestJS?

NestJS brings opinionated structure that aligns well with this project's evaluation criteria:

- **Modules** enforce clean separation of concerns out of the box
- **Dependency injection** makes services easy to test and swap
- **Code-first GraphQL** (`@Resolver`, `@Query`, `@ObjectType`) keeps schema
  and implementation co-located and type-safe — no SDL/resolver drift
- **`HttpModule`** wraps Axios with NestJS DI, avoiding raw fetch calls in services
- **Built-in pipes** (`ValidationPipe`) handle input validation cleanly

---

## Repository Structure

NestJS uses a **module-per-feature** convention. Each domain concern lives in its own
module folder containing its resolver, service, models, and DTOs.

```
/
├── backend/
│   ├── src/
│   │   ├── forecast/                        # Feature module: core domain
│   │   │   ├── forecast.module.ts           # Imports HttpModule + sibling modules
│   │   │   ├── forecast.resolver.ts         # @Resolver — GraphQL query entry point
│   │   │   ├── forecast.service.ts          # Orchestrates geo + weather + ranking
│   │   │   └── models/
│   │   │       ├── city-forecast.model.ts   # @ObjectType: CityForecastResult
│   │   │       ├── activity-ranking.model.ts# @ObjectType: ActivityRanking
│   │   │       ├── day-score.model.ts       # @ObjectType: DayScore
│   │   │       └── weather-conditions.model.ts
│   │   │
│   │   ├── geocoding/                       # Feature module: geocoding
│   │   │   ├── geocoding.module.ts
│   │   │   └── geocoding.service.ts         # City → lat/lng via Open-Meteo
│   │   │
│   │   ├── weather/                         # Feature module: weather data
│   │   │   ├── weather.module.ts
│   │   │   ├── weather.service.ts           # Open-Meteo Forecast API
│   │   │   ├── marine.service.ts            # Open-Meteo Marine API
│   │   │   └── interfaces/
│   │   │       ├── open-meteo-forecast.interface.ts
│   │   │       └── open-meteo-marine.interface.ts
│   │   │
│   │   ├── ranking/                         # Feature module: scoring engine
│   │   │   ├── ranking.module.ts
│   │   │   ├── ranking.service.ts           # Orchestrates individual scorers
│   │   │   └── scorers/
│   │   │       ├── skiing.scorer.ts         # Pure scoring function
│   │   │       ├── surfing.scorer.ts
│   │   │       ├── outdoor.scorer.ts
│   │   │       └── indoor.scorer.ts
│   │   │
│   │   ├── common/
│   │   │   └── enums/
│   │   │       └── activity.enum.ts         # registerEnumType: SKIING | SURFING …
│   │   │
│   │   ├── app.module.ts                    # Root module — imports all features
│   │   └── main.ts                          # NestFactory bootstrap
│   │
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CitySearch.tsx       # Search input + submit
│   │   │   ├── ActivityCard.tsx     # Per-activity score display
│   │   │   ├── DailyScoreChart.tsx  # 7-day score chart (Recharts)
│   │   │   └── LoadingState.tsx     # Skeleton / spinner
│   │   ├── graphql/
│   │   │   └── queries.ts           # Apollo query definitions
│   │   ├── hooks/
│   │   │   └── useCityForecast.ts   # Apollo query hook wrapper
│   │   ├── utils/
│   │   │   └── formatters.ts        # Date, score, label formatting
│   │   └── App.tsx
│   ├── package.json
│   └── tsconfig.json
│
├── project-scope.md
└── README.md
```

---

## GraphQL API

NestJS uses the **code-first** approach: GraphQL schema is auto-generated from
TypeScript classes decorated with `@ObjectType`, `@Field`, and `@Resolver`.
There are no hand-written `.graphql` SDL files — the schema is the source of truth
derived directly from the TypeScript models.

### Query

```graphql
query GetCityForecast($city: String!) {
  cityForecast(city: $city) {
    city
    country
    latitude
    longitude
    rankings {
      activity
      score
      rating
      bestDay
      weekSummary
      dailyScores {
        date
        score
        conditions {
          temperatureMax
          temperatureMin
          precipitationSum
          snowfallSum
          sunshineDuration
          windSpeedMax
          precipitationProbabilityMax
          waveHeightMax
        }
      }
    }
  }
}
```

### Response Shape (auto-generated from NestJS models)

The GraphQL schema is derived from decorated TypeScript classes. Example:

```typescript
// forecast/models/city-forecast.model.ts
@ObjectType()
export class CityForecastResult {
  @Field()        city: string;
  @Field()        country: string;
  @Field()        latitude: number;
  @Field()        longitude: number;
  @Field(() => [ActivityRanking])
                  rankings: ActivityRanking[];
}

// forecast/models/activity-ranking.model.ts
@ObjectType()
export class ActivityRanking {
  @Field(() => Activity)  activity: Activity;   // enum: SKIING | SURFING | OUTDOOR | INDOOR
  @Field()                score: number;         // 0–100 weekly aggregate
  @Field()                rating: string;        // "Excellent" | "Good" | "Fair" | "Poor"
  @Field()                bestDay: string;       // ISO date of highest-scoring day
  @Field()                weekSummary: string;
  @Field(() => [DayScore]) dailyScores: DayScore[];
}
```

The auto-generated SDL (written to `schema.gql` at build time) will match the
query shape described above exactly.

---

## External API Dependencies

### 1. Open-Meteo Geocoding
- **Endpoint:** `https://geocoding-api.open-meteo.com/v1/search`
- **Purpose:** Resolve a city name to latitude, longitude, country
- **Key param:** `name={city}&count=1&language=en&format=json`

### 2. Open-Meteo Forecast
- **Endpoint:** `https://api.open-meteo.com/v1/forecast`
- **Purpose:** 7-day daily weather forecast
- **Key params:**
  - `latitude`, `longitude`
  - `daily=temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,`
    `sunshine_duration,wind_speed_10m_max,precipitation_probability_max`
  - `timezone=auto`
  - `forecast_days=7`

### 3. Open-Meteo Marine API
- **Endpoint:** `https://marine-api.open-meteo.com/v1/marine`
- **Purpose:** Wave height data for surfing score
- **Key params:**
  - `latitude`, `longitude`
  - `daily=wave_height_max,wind_wave_height_max`
  - `timezone=auto`

> **Note:** Marine API returns no data for landlocked cities. The surfing scorer
> must handle null wave data gracefully, resulting in a low (near-zero) score.

---

## Ranking / Scoring Engine

Each activity is scored **per day** from 0–100 using a weighted formula applied to
Open-Meteo variables. The weekly aggregate score is the mean of daily scores.

### Skiing

| Variable | Weight | Ideal Condition |
|---|---|---|
| `snowfall_sum` | 0.45 | ≥ 10 cm/day |
| `temperature_2m_max` | 0.30 | ≤ −2 °C |
| `precipitation_probability_max` | 0.15 | < 30% (clear skies) |
| `wind_speed_10m_max` | 0.10 | < 30 km/h |

### Surfing

| Variable | Weight | Ideal Condition |
|---|---|---|
| `wave_height_max` | 0.50 | 1.5 – 3.0 m |
| `wind_speed_10m_max` | 0.25 | 10 – 25 km/h (offshore) |
| `precipitation_probability_max` | 0.15 | < 40% |
| `temperature_2m_max` | 0.10 | ≥ 18 °C |

### Outdoor Sightseeing

| Variable | Weight | Ideal Condition |
|---|---|---|
| `sunshine_duration` | 0.40 | ≥ 8 hours |
| `precipitation_sum` | 0.30 | 0 mm |
| `temperature_2m_max` | 0.20 | 18 – 26 °C |
| `wind_speed_10m_max` | 0.10 | < 20 km/h |

### Indoor Sightseeing

Indoor sightseeing is **inversely correlated** with outdoor conditions — a bad
outdoor day is a good indoor day.

```
indoor_score = 100 − outdoor_sightseeing_score
```

A small baseline bonus (+10, capped at 100) is applied to avoid scoring Indoor
at zero on a perfect outdoor day, since indoor activities are always viable.

---

## Data Flow

```
User enters city name
        ↓
React CitySearch component
        ↓
Apollo Client fires GraphQL query → NestJS backend (:4000/graphql)
        ↓
ForecastResolver (@Query() cityForecast)
        ↓
ForecastService.getCityForecast(city)
        ↓
  GeocodingService (HttpModule/Axios)  →  Open-Meteo Geocoding API
        ↓                                 (returns lat, lng, country)
  WeatherService  (HttpModule/Axios)   →  Open-Meteo Forecast API
  MarineService   (HttpModule/Axios)   →  Open-Meteo Marine API
        ↓                                 (returns 7-day daily arrays)
  RankingService
    ├── SkiingScorer.score(day)
    ├── SurfingScorer.score(day)
    ├── OutdoorScorer.score(day)
    └── IndoorScorer.score(outdoorScore)
        ↓                                 (pure functions, no I/O)
GraphQL response: CityForecastResult
        ↓
Apollo Client cache
        ↓
React renders ActivityCards + DailyScoreChart
```

---

## Frontend Behaviour

- **City search** with basic client-side validation (non-empty, min 2 chars)
- **Error state** for unrecognised city names (geocoding returns empty results)
- **Loading state** while query is in flight
- **Four ActivityCards**, sorted by descending weekly score
- **Each card shows:** activity name, aggregate score, rating label, best day, week summary
- **Expandable 7-day chart** per activity using Recharts
- **Landlocked city notice** on the Surfing card when marine data is unavailable

---

## What Is Explicitly Out of Scope

| Feature | Reason Skipped |
|---|---|
| User authentication | No persistent user data in this app |
| Database / caching layer | Data is ephemeral; a Redis cache would be the next step in production |
| Rate limiting | Not needed for a test; `@nestjs/throttler` would be the production fix |
| Unit + integration tests | Ranking functions are pure and easily testable; skipped for time |
| Hourly granularity | Daily aggregates are sufficient for a 7-day planning view |
| Multiple city comparison | Useful feature; adds UI complexity out of scope here |
| PWA / offline support | Not relevant for a data-driven forecast tool |
| CI/CD pipeline | Out of scope for a code test submission |

---

## Intentional Trade-offs

1. **Marine API null-handling over omission** — Rather than hiding the Surfing card
   for landlocked cities, a near-zero score with a clear message is shown. This is
   more honest to the user and easier to test.

2. **Daily over hourly scoring** — Open-Meteo provides hourly data, which would allow
   more precise scoring (e.g. best surf window of the day). Daily aggregates were
   chosen to keep the ranking model simple and explainable.

3. **No persistent caching** — Each search hits Open-Meteo fresh. In production,
   a short TTL cache (e.g. 1-hour Redis) per `{city, date}` key would reduce
   latency and external API load significantly.

4. **Indoor score derived from Outdoor** — Rather than building an independent
   indoor scorer (which would use mostly the same variables inversely), the
   derivation keeps the logic DRY and the relationship between the two activities
   transparent.

---

## How AI Was Used

- **Architecture planning:** Claude was used to reason about the tech stack,
  project structure, and GraphQL schema shape before any code was written.
- **Scoring weight rationale:** AI helped identify which Open-Meteo variables
  are relevant to each activity and suggest initial weight distributions.
- **Boilerplate acceleration:** TypeScript interfaces for Open-Meteo's API
  response shapes were generated with AI assistance and then verified against
  the actual API documentation.
- **README drafting:** Initial README structure was AI-assisted and then
  customised with project-specific decisions and trade-off reasoning.

All AI output was reviewed, adjusted, and integrated with deliberate judgment —
particularly the scoring logic, which was reasoned through manually to ensure
the weights reflect real-world activity conditions.

---

## Running the Project

```bash
# Backend (NestJS)
cd backend
npm install
npm run start:dev  # Starts NestJS on http://localhost:4000
                   # GraphQL playground at http://localhost:4000/graphql

# Frontend
cd frontend
npm install
npm run dev        # Starts React app on http://localhost:5173
```

### Key NestJS packages

```json
{
  "@nestjs/core": "^10",
  "@nestjs/common": "^10",
  "@nestjs/graphql": "^12",
  "@nestjs/apollo": "^12",
  "@nestjs/axios": "^3",
  "apollo-server-NestJS": "^3",
  "graphql": "^16",
  "axios": "^1",
  "class-transformer": "^0.5",
  "class-validator": "^0.14"
}
```

Environment variables: none required (Open-Meteo APIs are free and keyless).

### NestJS GraphQL config (`app.module.ts`)

```typescript
GraphQLModule.forRoot<ApolloDriverConfig>({
  driver: ApolloDriver,
  autoSchemaFile: 'schema.gql',  // generates SDL from decorators at startup
  sortSchema: true,
  playground: true,
}),
```
