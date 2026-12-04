// PROTO:shot — espresso opens the shot timer; every other method keeps the brew loop's timer. Delete with src/proto.
import { useLocalSearchParams } from 'expo-router';

import { methodById } from '@/data/sample';

import BeforeBrewProto from '../brew-loop/before';
import ShotProto from './index';

export default function BrewRoute() {
  const { method } = useLocalSearchParams<{ method: string }>();
  return methodById(method ?? '')?.kind === 'espresso' ? <ShotProto /> : <BeforeBrewProto />;
}
