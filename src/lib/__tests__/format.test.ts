import { compareGerman, formatSeconds } from '../format';

describe('formatSeconds', () => {
  it.each([
    [0, '0:00'],
    [5, '0:05'],
    [60, '1:00'],
    [90, '1:30'],
    [600, '10:00'],
    [89.6, '1:30'],
    [-3, '0:00'],
  ])('%p Sekunden → %p', (input, expected) => {
    expect(formatSeconds(input)).toBe(expected);
  });
});

describe('compareGerman', () => {
  it('sortiert Umlaute wie im Deutschen', () => {
    const sorted = ['Überzüge', 'Zug', 'Ausfallschritte', 'Rudern'].sort(compareGerman);
    expect(sorted).toEqual(['Ausfallschritte', 'Rudern', 'Überzüge', 'Zug']);
  });
});
