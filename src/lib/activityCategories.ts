// Shared activity-based categories for Budget & Expense forms and Financial Reports
export const ACTIVITY_CATEGORIES = [
  'Mid-Term Camp',
  'Mid-Term Camp (Feb/March)',
  'Mid-Term Camp (May/June)',
  'Mid-Term Camp (October)',
  'Easter Camp',
  'Summer Camp',
  'End Year Camp',
  'Day Camps',
  'Little Explorers',
  'Kenyan Experiences',
  'Homeschooling',
  'Archery',
  'Birthday Parties',
  'Corporate Events',
  'Kitty',
  'Others',
];

export const DEPARTMENT_LIST = [
  'Administration',
  'Programs',
  'Marketing',
  'Operations',
  'HR',
  'Others',
];

/**
 * Aliases map a user-friendly category label to all the underlying values
 * that may appear in DB columns like `camp_type`, `program_name`, `category`.
 * Lowercase, hyphen and space variants are all treated as the same token.
 */
export const ACTIVITY_ALIASES: Record<string, string[]> = {
  'mid-term camp': [
    'mid-term camp',
    'mid term camp',
    'midterm camp',
    'mid-term-feb',
    'mid-term-feb-march',
    'mid-term-may',
    'mid-term-may-june',
    'mid-term-oct',
    'mid-term-october',
    'mid-term feb/march',
    'mid-term may/june',
    'mid-term october',
    'feb/march camp',
    'may/june camp',
    'october camp',
  ],
  'mid-term camp (feb/march)': [
    'mid-term-feb',
    'mid-term-feb-march',
    'mid-term feb/march',
    'feb/march camp',
  ],
  'mid-term camp (may/june)': [
    'mid-term-may',
    'mid-term-may-june',
    'mid-term may/june',
    'may/june camp',
  ],
  'mid-term camp (october)': [
    'mid-term-oct',
    'mid-term-october',
    'mid-term october',
    'october camp',
  ],
  'easter camp': ['easter camp', 'easter-camp', 'easter'],
  'summer camp': ['summer camp', 'summer-camp', 'summer'],
  'end year camp': ['end year camp', 'end-year-camp', 'end-of-year-camp', 'end year'],
  'day camps': ['day camps', 'day-camps', 'nairobi day camps'],
  'little explorers': ['little explorers', 'little-explorers', 'little forest', 'little-forest'],
  'kenyan experiences': ['kenyan experiences', 'kenyan-experiences'],
  'homeschooling': ['homeschooling', 'homeschool', 'home-schooling'],
  'archery': ['archery'],
  'birthday parties': ['birthday parties', 'parties', 'parties & events', 'birthday-parties'],
  'corporate events': ['corporate events', 'team building', 'team-building', 'corporate'],
  'kitty': ['kitty'],
  'others': ['others', 'other', 'uncategorized'],
};

const normalize = (v: string): string =>
  v.toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * Returns true if the candidate value (e.g. a DB camp_type like
 * "mid-term-feb-march") matches any of the selected category labels
 * (e.g. "Mid-Term Camp"). Handles aliases, hyphen/space variants, and
 * substring fall-back.
 */
export const matchesActivity = (
  candidate: string | null | undefined,
  selectedCategories: string[]
): boolean => {
  if (!selectedCategories || selectedCategories.length === 0) return true;
  if (!candidate) return false;
  const cand = normalize(candidate);
  const candNoHyphen = cand.replace(/-/g, ' ');

  return selectedCategories.some(cat => {
    const catKey = normalize(cat);
    if (cand === catKey || candNoHyphen === catKey) return true;

    const aliases = ACTIVITY_ALIASES[catKey] || [catKey];
    return aliases.some(a => {
      const an = normalize(a);
      const anNoHyphen = an.replace(/-/g, ' ');
      return (
        cand === an ||
        candNoHyphen === an ||
        cand === anNoHyphen ||
        cand.includes(an) ||
        an.includes(cand) ||
        candNoHyphen.includes(anNoHyphen) ||
        anNoHyphen.includes(candNoHyphen)
      );
    });
  });
};

/**
 * Smart capitalize: first letter uppercase, rest lowercase.
 * Applied per word for natural input.
 */
export const smartCapitalize = (value: string): string => {
  return value
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};
