/**
 * Starting text of the Privacy Policy and the topics it must cover.
 * The live page shows whatever staff saved, so the editor uses missingPolicyTopics /
 * addMissingPolicyTopics to offer the topics a saved version lacks; nothing changes until staff save.
 */
export interface LegalSection {
  id: string;
  title: string;
  content: string;
}

interface PolicyTopic {
  key: string;
  title: string;
  content: string;
  /** The saved policy covers the topic when its text contains one phrase from every group. */
  covered: string[][];
  /** An existing section whose title matches is rewritten instead of adding a second one. */
  replaces?: RegExp;
}

export const POLICY_TOPICS: PolicyTopic[] = [
  {
    key: 'lawful-basis',
    title: 'Our Lawful Basis for Using Your Information',
    content:
      'Under the Kenya Data Protection Act, 2019 we rely on the following grounds:\n• Contract: to process your booking, run the programme and take payment\n• Consent: for photos and videos of your child, marketing messages and optional website tracking. You can withdraw consent at any time\n• Legal obligation: to keep financial and tax records\n• Legitimate interest: to keep participants safe, prevent misuse of our booking forms and improve our services\n• Vital interest: to share medical details with emergency services when a participant\'s safety requires it',
    covered: [['lawful basis', 'legal basis']],
  },
  {
    key: 'retention',
    title: 'Data Retention',
    content:
      'We keep booking, attendance and payment records for up to 7 years after the booking, because financial records must be kept for that period. After 7 years we remove names, phone numbers, email addresses, children\'s details and medical notes from booking records, and keep only the amounts and dates needed for our accounts. You may ask us to remove your details sooner; we will do so unless the law requires us to keep them.',
    covered: [['7 years', 'seven years']],
    replaces: /retention/i,
  },
  {
    key: 'object-portability',
    title: 'Objecting and Moving Your Data',
    content:
      'In addition to the rights listed above, you have the right to:\n• Object to how we use your information, including for marketing\n• Receive the information you gave us in a commonly used electronic format, or ask us to pass it to another organisation (data portability)\n• Be told how your information is used and who it is shared with\n\nTo use any of these rights, contact us using the details in this policy. We will respond within the period set by law.',
    covered: [['right to object', 'object to'], ['portab']],
  },
  {
    key: 'transfers',
    title: 'Transfers Outside Kenya',
    content:
      'Some of the companies that host our website and booking records, send our emails and process card and mobile payments may store or handle information on servers outside Kenya. We use providers that commit to protecting personal information to a standard comparable to Kenyan law, and we share only what each one needs to do its job.',
    covered: [['outside kenya', 'transfers outside', 'international transfer']],
  },
  {
    key: 'cookies',
    title: 'Cookies and Website Tracking',
    content:
      'We do not use advertising cookies.\n\nWith your permission, our website saves a random visitor reference in your browser and records the pages you visit, the buttons and links you click, the page you came from and your browser type, so we can see which pages are useful. This is switched on only after you accept on our cookie banner, and stops if you decline. You can change your choice at any time using the "Cookie settings" link at the bottom of every page.\n\nSeparately, the website saves a few items in your browser that it needs to work, such as your cookie choice, keeping you signed in, and a limit on repeated form submissions. These do not need consent.',
    covered: [['cookie settings']],
    replaces: /cookie/i,
  },
  {
    key: 'odpc',
    title: 'Complaints to the Data Protection Commissioner',
    content:
      'If you are unhappy with how we handle your information, please contact us first so we can put it right. You also have the right to complain to the Office of the Data Protection Commissioner (ODPC):\n\nBritam Tower, 12th Floor, Hospital Road, Upper Hill, Nairobi\nP.O. Box 30920-00100, Nairobi\nEmail: info@odpc.go.ke\nPhone: 0207801800\nWebsite: www.odpc.go.ke',
    covered: [['data protection commissioner', 'odpc']],
  },
];

const topic = (key: string) => POLICY_TOPICS.find((t) => t.key === key)!;
const asSection = (key: string, id: string): LegalSection => ({ id, title: topic(key).title, content: topic(key).content });

export const DEFAULT_PRIVACY_SECTIONS: LegalSection[] = [
  { id: '1', title: 'Introduction', content: 'Amuse Kenya ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services.' },
  { id: '2', title: 'Information We Collect', content: 'We collect personal information that you provide when registering for our programs, including:\n• Name and contact information (email, phone number)\n• Child\'s name, age, and relevant health information\n• Emergency contact details\n• Payment information\n• Photos and media (with consent)\n\nIf you accept website tracking, we also record the pages you visit, your browser type and the page you came from.' },
  { id: '3', title: 'How We Use Your Information', content: 'We use the collected information for:\n• Processing registrations and bookings\n• Communicating about programs, updates, and announcements\n• Ensuring the safety and wellbeing of participants\n• Processing payments and sending invoices\n• Improving our services and website experience\n• Marketing and promotional purposes (with consent)\n• Complying with legal obligations' },
  asSection('lawful-basis', '4'),
  { id: '5', title: 'Information Sharing', content: 'We do not sell your personal information. We may share your information with:\n• Service providers who assist in operating our business (payment processors, email services)\n• Emergency services when necessary for participant safety\n• Legal authorities when required by law\n• Third parties with your explicit consent' },
  asSection('transfers', '6'),
  { id: '7', title: 'Data Security', content: 'We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.' },
  asSection('retention', '8'),
  { id: '9', title: 'Your Rights', content: 'You have the right to:\n• Access the personal information we hold about you\n• Request correction of inaccurate information\n• Request deletion of your information (subject to legal requirements)\n• Opt out of marketing communications\n• Withdraw consent for photo/media use' },
  asSection('object-portability', '10'),
  { id: '11', title: 'Children\'s Privacy', content: 'We collect information about children only with parental or guardian consent. Parents and guardians have the right to review, update, or request deletion of their child\'s information by contacting us directly.' },
  asSection('cookies', '12'),
  { id: '13', title: 'Third-Party Links', content: 'Our website may contain links to third-party websites. We are not responsible for the privacy practices of these external sites. We encourage you to review their privacy policies before providing any personal information.' },
  { id: '14', title: 'Changes to This Policy', content: 'We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated "Last updated" date. We encourage you to review this policy periodically.' },
  asSection('odpc', '15'),
  { id: '16', title: 'Contact Us', content: 'If you have questions about this Privacy Policy or wish to exercise your rights, please contact us at info@amusekenya.co.ke or call 0114 705 763.\n\nAmuse Kenya\nKarura Forest, Gate F, Thigiri Ridge\nNairobi, Kenya' },
];

const policyText = (sections: LegalSection[]) =>
  sections.map((s) => `${s.title}\n${s.content}`).join('\n').toLowerCase();

/** Topics the given policy text does not cover yet. */
export function missingPolicyTopics(sections: LegalSection[] | null | undefined): PolicyTopic[] {
  const text = policyText(Array.isArray(sections) ? sections : []);
  return POLICY_TOPICS.filter((t) => !t.covered.every((group) => group.some((phrase) => text.includes(phrase))));
}

/**
 * Adds the missing topics for staff to review: a section on the same subject is rewritten,
 * anything else is placed before a closing "Contact" section, or at the end.
 */
export function addMissingPolicyTopics(sections: LegalSection[]): LegalSection[] {
  const result = sections.map((s) => ({ ...s }));
  const used = new Set(result.map((s) => s.id));
  const nextId = () => {
    let n = result.length + 1;
    while (used.has(String(n))) n += 1;
    used.add(String(n));
    return String(n);
  };
  for (const missing of missingPolicyTopics(sections)) {
    const existing = missing.replaces ? result.find((s) => missing.replaces!.test(s.title)) : undefined;
    if (existing) {
      existing.title = missing.title;
      existing.content = missing.content;
      continue;
    }
    const added = { id: nextId(), title: missing.title, content: missing.content };
    const last = result[result.length - 1];
    if (last && /contact/i.test(last.title)) result.splice(result.length - 1, 0, added);
    else result.push(added);
  }
  return result;
}
