import { describe, expect, test } from 'bun:test';
import { MAX_PAGE_PHOTOS, addPagePhotos, movePagePhoto, normalizePagePhotos } from '../../src/lib/pagePhotos';
import { mergeTeamBuildingConfig } from '../../src/hooks/useTeamBuildingPageConfig';
import { mergePartiesConfig } from '../../src/hooks/usePartiesPageConfig';
import { mergeWeekendTamashaConfig } from '../../src/hooks/useWeekendTamashaConfig';
import { mergeHomeschoolingConfig } from '../../src/hooks/useHomeschoolingPageConfig';

describe('page photos', () => {
  test('a page with nothing saved has no extra photos', () => {
    expect(normalizePagePhotos(undefined)).toEqual([]);
    expect(normalizePagePhotos('x')).toEqual([]);
    expect(mergeHomeschoolingConfig(null).gallery).toEqual([]);
    expect(mergeWeekendTamashaConfig(null).gallery).toEqual([]);
  });

  test('a photo only shows once it has an address', () => {
    expect(normalizePagePhotos([{ url: '', alt: 'no address' }, { url: ' https://a/b.jpg ', alt: ' Rope course ' }, null, { alt: 'x' }]))
      .toEqual([{ url: 'https://a/b.jpg', alt: 'Rope course' }]);
  });

  test('the list is capped', () => {
    const many = Array.from({ length: 40 }, (_, i) => ({ url: `https://a/${i}.jpg`, alt: '' }));
    expect(normalizePagePhotos(many)).toHaveLength(MAX_PAGE_PHOTOS);
    expect(addPagePhotos(normalizePagePhotos(many), ['https://a/new.jpg'])).toHaveLength(MAX_PAGE_PHOTOS);
  });

  test('adding skips a photo already listed', () => {
    const list = [{ url: 'https://a/1.jpg', alt: 'One' }];
    expect(addPagePhotos(list, ['https://a/1.jpg', 'https://a/2.jpg'])).toEqual([...list, { url: 'https://a/2.jpg', alt: '' }]);
  });

  test('reordering moves one step and ignores moves past the ends', () => {
    const list = [{ url: 'a', alt: '' }, { url: 'b', alt: '' }, { url: 'c', alt: '' }];
    expect(movePagePhoto(list, 0, 1).map((p) => p.url)).toEqual(['b', 'a', 'c']);
    expect(movePagePhoto(list, 0, -1)).toBe(list);
    expect(movePagePhoto(list, 2, 1)).toBe(list);
  });

  test('Weekend Tamasha keeps the photos saved before', () => {
    const merged = mergeWeekendTamashaConfig({ gallery: [{ url: 'https://a/1.jpg', alt: 'Archery' }, { url: '', alt: 'empty' }] });
    expect(merged.gallery).toEqual([{ url: 'https://a/1.jpg', alt: 'Archery' }]);
  });

  test('Team Building and Parties keep extra photos even on an older save', () => {
    const gallery = [{ url: 'https://a/1.jpg', alt: 'Team' }];
    expect(mergeTeamBuildingConfig({ contentVersion: -1, gallery }).gallery).toEqual(gallery);
    expect(mergePartiesConfig({ contentVersion: 'old', gallery }).gallery).toEqual(gallery);
  });
});
