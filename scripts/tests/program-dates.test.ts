import { expect, test } from 'bun:test';
import {
  getKenyaToday, getPublishedProgramDates, millisecondsUntilKenyaMidnight,
  resolveProgramDates, retainAvailableDates,
} from '../../src/utils/publishedProgramDates';
import { programTypes } from '../../src/services/programMappingService';

const now = new Date('2026-11-25T05:05:00Z');
const schedule = {
  programType: 'homeschooling', location: 'Kurura Gate F',
  start: '2026-11-23', end: '2027-02-26',
  eventDates: ['2026-11-23', '2026-11-25', '2026-11-27', '2027-01-06', '2027-02-26'],
};

test('Homeschooling includes only published dates, not intervening recurring Wednesdays or Fridays', () => {
  expect(getPublishedProgramDates([schedule], 'homeschooling', undefined, now))
    .toEqual(['2026-11-25', '2026-11-27', '2027-01-06', '2027-02-26']);
});

test('Little Explorers includes only its published dates, never another program', () => {
  const little = { ...schedule, programType: 'little-forest', eventDates: ['2026-11-26', '2026-11-30'] };
  expect(getPublishedProgramDates([schedule, little], 'little-forest', undefined, now))
    .toEqual(['2026-11-26', '2026-11-30']);
});

test('calendar-only mode excludes future saved form dates when no sessions are published', () => {
  expect(resolveProgramDates([], ['2026-12-01'], true, now)).toEqual([]);
});

test('calendar-only mode excludes saved dates once the last published session expires', () => {
  expect(resolveProgramDates(['2026-11-24'], ['2026-12-01'], true, now)).toEqual([]);
});

test('a session stays available today and expires at midnight Kenya time', () => {
  const dates = ['2026-11-25', '2026-11-27'];
  expect(resolveProgramDates(dates, [], true, new Date('2026-11-25T20:59:59Z'))).toEqual(dates);
  expect(resolveProgramDates(dates, [], true, new Date('2026-11-25T21:00:00Z'))).toEqual(['2026-11-27']);
  expect(getKenyaToday(new Date('2026-11-25T21:00:00Z'))).toBe('2026-11-26');
});

test('open forms schedule a refresh at Kenya midnight rather than browser midnight', () => {
  expect(millisecondsUntilKenyaMidnight(new Date('2026-11-25T20:59:00Z'))).toBe(60050);
  expect(millisecondsUntilKenyaMidnight(new Date('2026-11-25T21:00:00Z'))).toBe(86400050);
});

test('location-specific sessions do not leak into another location', () => {
  const ngong = { ...schedule, location: 'Ngong Sanctuary', eventDates: ['2026-11-26'] };
  expect(getPublishedProgramDates([schedule, ngong], 'homeschooling', ' ngong sanctuary ', now))
    .toEqual(['2026-11-26']);
  expect(getPublishedProgramDates([schedule], 'homeschooling', 'Ngong Sanctuary', now)).toEqual([]);
});

test('legacy events with no locations retain the existing all-location behavior', () => {
  expect(getPublishedProgramDates([{ ...schedule, location: undefined }], 'homeschooling', 'Kurura Gate F', now))
    .toEqual(['2026-11-25', '2026-11-27', '2027-01-06', '2027-02-26']);
});

test('explicit staff date ranges are supported without timezone-shifting their days', () => {
  const range = { ...schedule, eventDates: undefined, start: '2026-11-24T21:00:00Z', end: '2026-11-26T21:00:00Z' };
  expect(getPublishedProgramDates([range], 'homeschooling', undefined, now))
    .toEqual(['2026-11-25', '2026-11-26', '2026-11-27']);
});

test('unpublishing or expiring a selected date removes it without changing other selections', () => {
  expect(retainAvailableDates(['2026-11-25', '2026-11-27', '2027-01-06'], ['2026-11-27', '2027-01-06']))
    .toEqual(['2026-11-27', '2027-01-06']);
});

test('legacy camp fallbacks remain supported and seasonal camp mappings stay separate', () => {
  expect(resolveProgramDates([], ['2026-12-01'], false, now)).toEqual(['2026-12-01']);
  const october = { ...schedule, programType: 'mid-term-oct' };
  expect(getPublishedProgramDates([october], 'mid-term-october', undefined, now))
    .toEqual(['2026-11-25', '2026-11-27', '2027-01-06', '2027-02-26']);
  expect(getPublishedProgramDates([october], 'mid-term-feb-march', undefined, now)).toEqual([]);
});

test('staff calendar exposes both program types', () => {
  expect(programTypes.find((program) => program.value === 'little-forest')?.url).toBe('/programs/little-forest');
  expect(programTypes.find((program) => program.value === 'homeschooling')?.url).toBe('/programs/homeschooling');
});