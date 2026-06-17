import { registerEnumType } from '@nestjs/graphql';

export enum Activity {
  SKIING = 'SKIING',
  SURFING = 'SURFING',
  OUTDOOR = 'OUTDOOR',
  INDOOR = 'INDOOR',
}

registerEnumType(Activity, {
  name: 'Activity',
});
