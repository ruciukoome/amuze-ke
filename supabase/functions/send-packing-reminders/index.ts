// send-packing-reminders
// Invoked every hour by pg_cron. Sends the timed packing reminders (evening before, and for
// Experiences 14 days before, 3 days before and the day after) that Marketing has switched on.
// Wording and switches come only from the saved page and camp-form settings.
// Each reminder is recorded in packing_reminder_log before it is sent, so it can never go twice.

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";
import { Resend } from "npm:resend@2.0.0";

// BEGIN GENERATED PACKING EMAIL — run bun run sync:packing-email; do not edit this block.
const { PACKING_CAMP_TYPES, PACKING_PROGRAMS, kenyaTodayKey, normalizeCampReminders, normalizeProgramPackingConfig, buildPackingReminder, dueReminders, isProgramBikeDay, isPackingProgram } = (() => {
// Packing-list email ("What to Pack & Prepare") — pure logic, no Deno or browser APIs.
// Shared by the send-confirmation-email function, the Camp Form editor defaults and the tests,
// so the wording Marketing edits and the email parents receive can never drift apart.
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Seasonal camps that use the Camp Form editor; only these receive the packing email. */
const PACKING_CAMP_TYPES = [
    "easter",
    "summer",
    "end-year",
    "mid-term",
    "mid-term-feb-march",
    "mid-term-may-june",
    "mid-term-october",
    "holiday-camp",
];
const isPackingCampType = (campType) => typeof campType === "string" && PACKING_CAMP_TYPES.includes(campType);
const SEVEN_TO_TEN_ITEMS = [
    "Hydration bag or bottle sling",
    "Extra pair of shoes",
    "Long trousers and long sleeves for bushcraft days",
    "Nature journal and pencil",
];
const BASE_PACKING_CONFIG = {
    enabled: true,
    subject: "Amuse Kenya Camp: What to Pack & Prepare",
    intro: "Here is what to pack so your camper is ready for every booked day. Please label everything.",
    everydayItems: [
        "Full refillable water bottle",
        "Packed snack",
        "Sunscreen and a cap or hat",
        "A change of clothes",
        "Closed shoes with grip (no sandals or school shoes)",
        "A light sweater",
        "A small backpack your child can carry",
        "Insect repellent and a small towel",
    ],
    fullDayItems: ["Packed lunch"],
    medicalReminder: "Prescribed medicines or inhaler, with written instructions",
    ageBands: [
        {
            ageRange: "3-below",
            label: "Ages 2–3",
            karuraGroup: "Neem",
            ngongGroup: "Sunbird",
            items: ["Spare clothes, and nappies or pull-ups if needed", "A comfort item", "Gumboots for mud days"],
            bikeDayItems: ["A balance bike and helmet (not a pedal bike)"],
            ngongItems: [],
        },
        {
            ageRange: "4-6",
            label: "Ages 4–6",
            karuraGroup: "Grevillea",
            ngongGroup: "Narina",
            items: ["Spare clothes", "Rain boots and a rain layer"],
            bikeDayItems: ["Own bike with a working bell, and a helmet"],
            ngongItems: [],
        },
        {
            ageRange: "7-10",
            label: "Ages 7–10",
            karuraGroup: "Croton",
            ngongGroup: "Turako",
            items: [...SEVEN_TO_TEN_ITEMS],
            bikeDayItems: ["Own bike, helmet and bell"],
            ngongItems: [],
        },
        {
            ageRange: "11-15",
            label: "Ages 11–15",
            karuraGroup: "Mighty Oaks",
            ngongGroup: "Crown Eagle",
            items: [...SEVEN_TO_TEN_ITEMS, "Sturdy trail shoes for endurance days"],
            bikeDayItems: ["Own bike, helmet and bell"],
            ngongItems: ["Long sleeves for archery"],
        },
    ],
    bikeDays: { karura: [], ngong: [] },
    horseDays: { karura: [], ngong: [] },
    horseDayItems: ["Long trousers and closed shoes (helmets are provided)"],
    specialDates: [],
    houseRules: [
        "Please avoid nuts in packed food.",
        "No phones, tablets, smartwatches with cameras, toys or valuables. Our team will call you if your child needs you.",
    ],
};
/** Schedule facts that only hold for one camp season; Marketing can change them in the editor. */
const CAMP_PACKING_OVERRIDES = {
    "end-year": {
        bikeDays: { karura: ["Mon", "Tue", "Thu"], ngong: ["Mon", "Fri"] },
        horseDays: { karura: ["Wed", "Fri"], ngong: ["Tue", "Thu"] },
        specialDates: [
            { date: "2026-12-11", item: "Costume or traditional wear" },
            { date: "2026-12-23", item: "Something festive" },
            { date: "2026-12-31", item: "A plain T-shirt for painting" },
        ],
    },
};
const clone = (value) => JSON.parse(JSON.stringify(value));
const defaultPackingConfig = (campType) => clone({ ...BASE_PACKING_CONFIG, ...(campType ? CAMP_PACKING_OVERRIDES[campType] || {} : {}), reminders: CAMP_REMINDERS });
const cleanList = (value, fallback) => Array.isArray(value) ? value.map((v) => String(v ?? "").trim()).filter(Boolean) : fallback;
const cleanText = (value, fallback) => (typeof value === "string" ? value.trim() : fallback);
const cleanWeekdays = (value, fallback) => {
    if (!Array.isArray(value))
        return fallback;
    const picked = value
        .map((v) => WEEKDAYS.find((day) => day.toLowerCase() === String(v ?? "").trim().slice(0, 3).toLowerCase()))
        .filter((day) => Boolean(day));
    return WEEKDAYS.filter((day) => picked.includes(day));
};
/** Merge whatever Marketing saved over the defaults; a missing or malformed part keeps its default. */
const normalizePackingConfig = (saved, campType) => {
    const defaults = defaultPackingConfig(campType);
    if (!saved || typeof saved !== "object")
        return defaults;
    const s = saved;
    const savedBands = Array.isArray(s.ageBands) ? s.ageBands : [];
    const bikeDays = (s.bikeDays || {});
    const horseDays = (s.horseDays || {});
    return {
        enabled: typeof s.enabled === "boolean" ? s.enabled : defaults.enabled,
        subject: cleanText(s.subject, "") || defaults.subject,
        intro: cleanText(s.intro, defaults.intro),
        everydayItems: cleanList(s.everydayItems, defaults.everydayItems),
        fullDayItems: cleanList(s.fullDayItems, defaults.fullDayItems),
        medicalReminder: cleanText(s.medicalReminder, defaults.medicalReminder),
        ageBands: defaults.ageBands.map((band) => {
            const savedBand = savedBands.find((b) => b && b.ageRange === band.ageRange) || {};
            return {
                ageRange: band.ageRange,
                label: cleanText(savedBand.label, "") || band.label,
                karuraGroup: cleanText(savedBand.karuraGroup, band.karuraGroup),
                ngongGroup: cleanText(savedBand.ngongGroup, band.ngongGroup),
                items: cleanList(savedBand.items, band.items),
                bikeDayItems: cleanList(savedBand.bikeDayItems, band.bikeDayItems),
                ngongItems: cleanList(savedBand.ngongItems, band.ngongItems),
            };
        }),
        bikeDays: {
            karura: cleanWeekdays(bikeDays.karura, defaults.bikeDays.karura),
            ngong: cleanWeekdays(bikeDays.ngong, defaults.bikeDays.ngong),
        },
        horseDays: {
            karura: cleanWeekdays(horseDays.karura, defaults.horseDays.karura),
            ngong: cleanWeekdays(horseDays.ngong, defaults.horseDays.ngong),
        },
        horseDayItems: cleanList(s.horseDayItems, defaults.horseDayItems),
        specialDates: Array.isArray(s.specialDates)
            ? s.specialDates
                .map((entry) => ({ date: String(entry?.date ?? "").trim(), item: String(entry?.item ?? "").trim() }))
                .filter((entry) => parseDateKey(entry.date) && entry.item)
            : defaults.specialDates,
        houseRules: cleanList(s.houseRules, defaults.houseRules),
        reminders: normalizeCampReminders(s),
    };
};
/** Date-only strings are read as calendar days (UTC maths), never shifted by a timezone. */
function parseDateKey(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ""));
    if (!match)
        return null;
    const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day)
        return null;
    const weekday = WEEKDAYS[date.getUTCDay()];
    return { key: `${match[1]}-${match[2]}-${match[3]}`, weekday, label: `${weekday} ${day} ${MONTHS[month - 1]}` };
}
/** Today's date in Kenya (UTC+3, no daylight saving). */
const kenyaTodayKey = (now = new Date()) => new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const NO_MEDICAL_NOTE = /^(no|none|nil|n\/?a|na|nothing|-+|\.+)$/i;
/** What each child needs for the days still ahead of them; children with no upcoming day are left out. */
const buildChildPackingLists = ({ config, location, children, today }) => {
    const venue = String(location ?? "").toLowerCase().includes("ngong") ? "ngong" : "karura";
    const lists = [];
    for (const child of children || []) {
        const sessions = child.selectedSessions || child.sessionTypes || {};
        const seen = new Set();
        const days = (Array.isArray(child.selectedDates) ? child.selectedDates : [])
            .map((raw) => ({ raw, parsed: parseDateKey(raw) }))
            .filter(({ parsed }) => parsed && parsed.key > today && !seen.has(parsed.key) && seen.add(parsed.key))
            .map(({ raw, parsed }) => {
            const session = sessions[raw] ?? sessions[parsed.key];
            return {
                date: parsed.key,
                weekday: parsed.weekday,
                label: parsed.label,
                session: (session === "full" ? "full" : session === "half" ? "half" : ""),
            };
        })
            .sort((a, b) => a.date.localeCompare(b.date));
        if (days.length === 0)
            continue;
        const band = config.ageBands.find((b) => b.ageRange === child.ageRange);
        const hasFullDay = days.some((d) => d.session === "full");
        const bikeDayNames = config.bikeDays[venue];
        const horseDayNames = config.horseDays[venue];
        const bikeDays = days.filter((d) => bikeDayNames.includes(d.weekday)).map((d) => d.label);
        const horseDays = days.filter((d) => horseDayNames.includes(d.weekday)).map((d) => d.label);
        const bikeItems = band?.bikeDayItems || [];
        const note = String(child.specialNeeds ?? "").trim();
        // With no bike weekdays set for the venue we cannot tell which days are bike days, so say "on bike days".
        const genericBikeItems = bikeDayNames.length === 0 ? bikeItems.map((item) => `On bike days: ${item}`) : [];
        lists.push({
            childName: String(child.childName ?? "").trim() || "Your camper",
            group: band ? (venue === "ngong" ? band.ngongGroup : band.karuraGroup) : "",
            bandLabel: band?.label || "",
            days: days.map(({ date, label, session }) => ({ date, label, session })),
            everyday: [...config.everydayItems, ...(hasFullDay ? config.fullDayItems : [])],
            ageItems: [...(band?.items || []), ...(venue === "ngong" ? band?.ngongItems || [] : []), ...genericBikeItems],
            bikeDays: bikeItems.length > 0 ? bikeDays : [],
            bikeItems: bikeDays.length > 0 ? bikeItems : [],
            horseDays: config.horseDayItems.length > 0 ? horseDays : [],
            horseItems: horseDays.length > 0 ? config.horseDayItems : [],
            specialDays: config.specialDates
                .map((entry) => ({ entry, day: days.find((d) => d.date === entry.date) }))
                .filter(({ day }) => day)
                .map(({ entry, day }) => ({ label: day.label, item: entry.item })),
            medicalReminder: note && !NO_MEDICAL_NOTE.test(note) ? config.medicalReminder : "",
        });
    }
    return lists;
};
const listHtml = (items) => `<ul style="padding-left: 20px; margin: 6px 0 12px 0;">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
const sectionHtml = (title, items) => items.length > 0 ? `<p style="margin: 12px 0 0 0;"><strong>${escapeHtml(title)}</strong></p>${listHtml(items)}` : "";
/** The standalone packing email, or null when it is switched off or no child has a day still to come. */
const buildPackingEmail = (input) => {
    const { config } = input;
    if (!config.enabled)
        return null;
    const lists = buildChildPackingLists(input);
    if (lists.length === 0)
        return null;
    const venueName = String(input.location ?? "").toLowerCase().includes("ngong") ? "Ngong Sanctuary" : "Karura Gate F";
    const childrenHtml = lists
        .map((list) => {
        const heading = list.group ? `${list.childName}: ${list.group} group (${venueName})` : `${list.childName} (${venueName})`;
        const dayLabels = list.days.map((d) => `${d.label}${d.session === "full" ? " (Full Day)" : d.session === "half" ? " (Half Day)" : ""}`);
        return `
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 14px;">
          <h3 style="margin: 0 0 6px 0; color: #2d5016;">${escapeHtml(heading)}</h3>
          <p style="margin: 0; font-size: 14px; color: #555;"><strong>Booked days:</strong> ${escapeHtml(dayLabels.join(", "))}</p>
          ${sectionHtml("Every day", list.everyday)}
          ${sectionHtml(list.bandLabel ? `Also for ${list.bandLabel}` : "Also pack", list.ageItems)}
          ${sectionHtml(`Bike days (${list.bikeDays.join(", ")})`, list.bikeItems)}
          ${sectionHtml(`Horse riding days (${list.horseDays.join(", ")})`, list.horseItems)}
          ${sectionHtml("Special days", list.specialDays.map((d) => `${d.label}: ${d.item}`))}
          ${list.medicalReminder ? `<p style="margin: 12px 0 0 0; padding: 10px; background-color: #fff3cd; border-left: 4px solid #ffc107; border-radius: 4px;"><strong>Medical:</strong> ${escapeHtml(list.medicalReminder)}</p>` : ""}
        </div>`;
    })
        .join("");
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
          <div style="background-color: #2d5016; color: white; padding: 25px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0; font-size: 26px;">What to Pack &amp; Prepare</h1>
            ${input.campTitle ? `<p style="margin: 10px 0 0 0; font-size: 14px; opacity: 0.9;">${escapeHtml(input.campTitle)}</p>` : ""}
          </div>
          <div style="background-color: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
            <p style="font-size: 16px;">Dear <strong>${escapeHtml(input.parentName || "Parent")}</strong>,</p>
            ${config.intro ? `<p>${escapeHtml(config.intro)}</p>` : ""}
            ${childrenHtml}
            ${config.houseRules.length > 0
        ? `<div style="background-color: #e8f5e9; padding: 15px; border-radius: 8px; margin: 20px 0 0 0; border-left: 4px solid #2d5016;">
              <h3 style="margin: 0; color: #2d5016;">Please remember</h3>
              ${listHtml(config.houseRules)}
            </div>`
        : ""}
            <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #ddd;">
              <p style="margin: 0;">Your check-in QR code is in your registration confirmation email.</p>
              <p style="margin: 8px 0 0 0;"><strong>Email:</strong> info@amusekenya.co.ke<br><strong>Phone:</strong> +254 114 705 763</p>
            </div>
          </div>
        </body>
      </html>`;
    return { subject: config.subject, html };
};
const REMINDER_LABELS = {
    eveningBefore: "6:00 PM the evening before",
    days14: "14 days before",
    days3: "3 days before",
    dayAfter: "The day after (feedback)",
};
const PACKING_PROGRAMS = ["homeschooling", "weekend-tamasha", "little-forest", "kenyan-experiences"];
const isPackingProgram = (program) => typeof program === "string" && PACKING_PROGRAMS.includes(program);
/** Days away from the session for each reminder: tomorrow, in 14 days, in 3 days, yesterday. */
const REMINDER_OFFSETS = { eveningBefore: 1, days14: 14, days3: 3, dayAfter: -1 };
const sendTime = (enabled, subject, message) => ({ enabled, subject, message });
const CAMP_REMINDERS = {
    eveningBefore: sendTime(false, "See you tomorrow at camp", "Hi {parent_name}, see you tomorrow at camp! Quick check: water bottle, snack, sunscreen and hat, a change of clothes and closed shoes."),
};
const cleanSendTime = (value, fallback) => {
    const s = (value && typeof value === "object" ? value : {});
    return {
        enabled: typeof s.enabled === "boolean" ? s.enabled : fallback.enabled,
        subject: cleanText(s.subject, "") || fallback.subject,
        message: cleanText(s.message, fallback.message),
    };
};
const cleanReminders = (saved, defaults) => {
    const s = (saved && typeof saved === "object" ? saved : {});
    const result = {};
    Object.keys(defaults).forEach((key) => {
        result[key] = cleanSendTime(s[key], defaults[key]);
    });
    return result;
};
/** Reminder switches for a seasonal camp; they are saved beside the camp's packing settings. */
const normalizeCampReminders = (savedPacking) => cleanReminders(savedPacking?.reminders, clone(CAMP_REMINDERS));
const EXPERIENCE_TRIPS = [
    { id: "mt-kenya", label: "Mount Kenya" },
    { id: "coast", label: "Swahili Coast" },
    { id: "mara", label: "Mara" },
    { id: "chalbi", label: "Chalbi" },
    { id: "western", label: "Western Kenya" },
];
const BIKE_BLOCK = [
    "Bring your bike and a helmet. Helmets are a must for every rider.",
    "Your bike needs to be in good condition: working brakes, pumped tyres and an oiled chain. Our team checks bikes on arrival, and a bike that isn't safe can't be ridden.",
    "No bike? Hire one at the forest for KES 580 per bike, paid directly to the forest. Our Lead Facilitator will guide you on arrival during ground registration.",
];
const COLD_NIGHT_ITEMS = ["Heavy jacket", "Warm hat", "Thermal layers"];
const EMPTY_PROGRAM_CONFIG = {
    enabled: false,
    subject: "Amuse Kenya: What to Pack & Prepare",
    intro: "",
    sections: [],
    note: "",
    bikeTitle: "Biking day!",
    bikeItems: [],
    bikeWeekdays: [],
    reminderBikeLine: "",
    beforeDeparture: [],
    tripExtras: {},
    closing: [],
    feedbackLink: "",
    reminders: { eveningBefore: sendTime(false, "See you tomorrow", "") },
};
const PROGRAM_PACKING_DEFAULTS = {
    homeschooling: {
        enabled: true,
        subject: "Amuse Kenya Homeschool: What to Carry",
        intro: "Here is what to carry for every booked Homeschool session, 9:00 AM - 1:00 PM.",
        sections: [
            {
                title: "What to carry",
                items: [
                    "Water bottle, filled",
                    "Healthy snack and a packed lunch",
                    "Comfortable clothes that can get muddy, plus a warm sweater",
                    "Closed shoes or trainers",
                    "Hat and sunscreen",
                    "A change of clothes in a labelled bag",
                    "Raincoat and gumboots",
                    "Any daily medication, labelled with the child's name",
                ],
            },
        ],
        note: "Rain doesn't stop the fun. If it rains, activities move under our tents, so just pack a raincoat and gumboots.",
        bikeItems: BIKE_BLOCK,
        bikeWeekdays: ["Fri"],
        reminderBikeLine: "Don't forget the bike and helmet, or hire a bike at the forest for KES 580, paid to the forest. Our Lead Facilitator will guide you on arrival.",
        reminders: {
            eveningBefore: sendTime(true, "See you tomorrow at Homeschool", "Hi {parent_name}, see you tomorrow at 9:00 AM for Homeschool! Quick check: water bottle, snack and lunch, change of clothes, raincoat and gumboots."),
        },
    },
    "weekend-tamasha": {
        enabled: true,
        subject: "Amuse Kenya Weekend Tamasha: What to Carry",
        intro: "You're all set for Tamasha! Here is what to carry.",
        sections: [
            {
                title: "What to carry",
                items: [
                    "Water bottle, filled",
                    "Snacks or a picnic",
                    "Comfortable play clothes and closed shoes",
                    "Hat and sunscreen",
                    "Raincoat on rainy-season weekends",
                ],
            },
        ],
        bikeItems: BIKE_BLOCK,
        reminderBikeLine: "Please bring your bike and helmet, and check that the brakes, tyres and chain are in good condition. No bike? Hire one at the forest for KES 580, paid to the forest. Our Lead Facilitator will guide you on arrival.",
        reminders: {
            eveningBefore: sendTime(true, "See you at Tamasha tomorrow", "Hi {parent_name}, see you at Tamasha tomorrow! Bring water, snacks, a hat and sunscreen."),
        },
    },
    "little-forest": {
        subject: "Amuse Kenya Little Forest Explorers: What to Carry",
    },
    "kenyan-experiences": {
        enabled: true,
        subject: "Amuse Kenya Experiences: What to Pack & Prepare",
        intro: "Here is the packing list for your overnight Experience.",
        sections: [
            { title: "Sleeping", items: ["Sleeping bag", "Small pillow", "Warm pyjamas"] },
            {
                title: "Clothes",
                items: ["One outfit per day plus one spare", "Warm sweater or fleece", "Light rain jacket", "Closed walking shoes", "Sandals or slippers"],
            },
            {
                title: "Wash bag",
                items: ["Toothbrush and toothpaste", "Soap", "Small towel", "Comb", "Sunscreen", "Lip balm", "Insect repellent"],
            },
            { title: "Outdoors", items: ["Water bottle", "Hat", "Small torch with spare batteries", "Small daypack"] },
            {
                title: "Health",
                items: ["Any medication in its original box, labelled, with written dosage instructions for the lead coach"],
            },
            { title: "Documents", items: ["Copy of birth certificate", "Signed consent form", "Medical form"] },
            { title: "Leave at home", items: ["Phones and tablets", "Valuables", "Sweets and fizzy drinks"] },
        ],
        beforeDeparture: ["Medical form and consent form", "Emergency contacts"],
        tripExtras: {
            "mt-kenya": COLD_NIGHT_ITEMS,
            coast: ["Swimwear", "Towel"],
            mara: [],
            chalbi: [],
            western: COLD_NIGHT_ITEMS,
        },
        closing: ["Please leave phones, tablets and valuables at home. We share updates with parents every evening."],
        reminders: {
            days14: sendTime(false, "Your Experience is two weeks away", "Hi {parent_name}, {program} is two weeks away! Please complete the medical and consent forms before departure."),
            days3: sendTime(false, "Three days to go", "Hi {parent_name}, three days to go! Please check the packing list we emailed you when you booked."),
            eveningBefore: sendTime(false, "All set for tomorrow?", "Hi {parent_name}, all set for tomorrow? Sleeping bag, warm layers, medication and birth certificate copy."),
            dayAfter: sendTime(false, "Thank you from Amuse Kenya", "Hi {parent_name}, thank you for trusting us! We'd love your feedback: {feedback_link}"),
        },
    },
};
const defaultProgramPackingConfig = (program) => clone({ ...EMPTY_PROGRAM_CONFIG, ...(program ? PROGRAM_PACKING_DEFAULTS[program] || {} : {}) });
/** Merge whatever Marketing saved over the programme's defaults; a missing or malformed part keeps its default. */
const normalizeProgramPackingConfig = (saved, program) => {
    const defaults = defaultProgramPackingConfig(program);
    if (!saved || typeof saved !== "object")
        return defaults;
    const s = saved;
    const savedExtras = (s.tripExtras && typeof s.tripExtras === "object" ? s.tripExtras : {});
    const tripExtras = {};
    Object.keys(defaults.tripExtras).forEach((trip) => {
        tripExtras[trip] = cleanList(savedExtras[trip], defaults.tripExtras[trip]);
    });
    return {
        enabled: typeof s.enabled === "boolean" ? s.enabled : defaults.enabled,
        subject: cleanText(s.subject, "") || defaults.subject,
        intro: cleanText(s.intro, defaults.intro),
        sections: Array.isArray(s.sections)
            ? s.sections
                .filter((section) => section && typeof section === "object")
                .map((section) => ({ title: cleanText(section.title, ""), items: cleanList(section.items, []) }))
            : defaults.sections,
        note: cleanText(s.note, defaults.note),
        bikeTitle: cleanText(s.bikeTitle, "") || defaults.bikeTitle,
        bikeItems: cleanList(s.bikeItems, defaults.bikeItems),
        bikeWeekdays: cleanWeekdays(s.bikeWeekdays, defaults.bikeWeekdays),
        reminderBikeLine: cleanText(s.reminderBikeLine, defaults.reminderBikeLine),
        beforeDeparture: cleanList(s.beforeDeparture, defaults.beforeDeparture),
        tripExtras,
        closing: cleanList(s.closing, defaults.closing),
        feedbackLink: cleanText(s.feedbackLink, defaults.feedbackLink),
        reminders: cleanReminders(s.reminders, defaults.reminders),
    };
};
/** A saved date as a Kenya calendar day. Date-only text is used as written; a timestamp is read in Kenya time. */
const kenyaDayOf = (value) => {
    const raw = value && typeof value === "object" && "date" in value ? value.date : value;
    const text = String(raw ?? "").trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(text))
        return parseDateKey(text)?.key || "";
    const time = Date.parse(text);
    return Number.isNaN(time) ? "" : kenyaTodayKey(new Date(time));
};
/** The calendar day a number of days after (or before) another. */
const shiftDay = (day, offset) => {
    const parsed = parseDateKey(day);
    if (!parsed)
        return "";
    return new Date(Date.parse(`${parsed.key}T00:00:00Z`) + offset * 86_400_000).toISOString().slice(0, 10);
};
const dayLabel = (day) => parseDateKey(day)?.label || "";
const childDays = (child) => Array.from(new Set((Array.isArray(child?.selectedDates) ? child.selectedDates : []).map(kenyaDayOf).filter(Boolean))).sort();
/** Whether a child's booked day is a bike day: Bike training at Weekend Tamasha, a bike weekday elsewhere. */
const isProgramBikeDay = (program, config, child, day) => {
    if (program === "weekend-tamasha") {
        const activities = child?.selectedActivities && typeof child.selectedActivities === "object" ? child.selectedActivities[day] : [];
        return (Array.isArray(activities) ? activities : []).some((name) => /bik/i.test(String(name)) && !/^adult:/i.test(String(name)));
    }
    if (program === "kenyan-experiences")
        return false;
    const weekday = parseDateKey(day)?.weekday;
    return Boolean(weekday && config.bikeWeekdays.includes(weekday));
};
const packingShell = (heading, title, parentName, body) => `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
          <div style="background-color: #2d5016; color: white; padding: 25px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0; font-size: 26px;">${escapeHtml(heading)}</h1>
            ${title ? `<p style="margin: 10px 0 0 0; font-size: 14px; opacity: 0.9;">${escapeHtml(title)}</p>` : ""}
          </div>
          <div style="background-color: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
            <p style="font-size: 16px;">Dear <strong>${escapeHtml(parentName || "Parent")}</strong>,</p>
            ${body}
            <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #ddd;">
              <p style="margin: 0;"><strong>Email:</strong> info@amusekenya.co.ke<br><strong>Phone:</strong> +254 114 705 763</p>
            </div>
          </div>
        </body>
      </html>`;
const greenBox = (title, items) => items.length > 0
    ? `<div style="background-color: #e8f5e9; padding: 15px; border-radius: 8px; margin: 16px 0 0 0; border-left: 4px solid #2d5016;">
              <h3 style="margin: 0; color: #2d5016;">${escapeHtml(title)}</h3>
              ${listHtml(items)}
            </div>`
    : "";
/** The on-booking packing email for a programme page, or null when it is off, empty, or no day is still to come. */
const buildProgramPackingEmail = (input) => {
    const { program, config, today } = input;
    if (!config.enabled || !isPackingProgram(program))
        return null;
    const sections = config.sections.filter((section) => section.items.length > 0);
    if (sections.length === 0)
        return null;
    let daysHtml = "";
    let bikeHtml = "";
    let extrasHtml = "";
    if (program === "kenyan-experiences") {
        const days = Array.from(new Set((input.preferredDates || []).map(kenyaDayOf).filter((day) => day > today))).sort();
        if (days.length === 0)
            return null;
        const trip = EXPERIENCE_TRIPS.find((entry) => entry.id === input.circuit);
        daysHtml = `<p style="margin: 0 0 12px 0; font-size: 14px; color: #555;">${trip ? `<strong>Experience:</strong> ${escapeHtml(trip.label)}<br>` : ""}<strong>Preferred dates:</strong> ${escapeHtml(days.map(dayLabel).join(", "))}</p>`;
        extrasHtml = greenBox("Please complete before departure", config.beforeDeparture);
    }
    else {
        const rows = [];
        const bikeRows = [];
        for (const child of input.children || []) {
            const days = childDays(child).filter((day) => day > today);
            if (days.length === 0)
                continue;
            const name = String(child.childName ?? child.name ?? "").trim() || "Your child";
            rows.push(`${name}: ${days.map(dayLabel).join(", ")}`);
            const bikeDays = days.filter((day) => isProgramBikeDay(program, config, child, day));
            if (bikeDays.length > 0)
                bikeRows.push(`${name}: ${bikeDays.map(dayLabel).join(", ")}`);
        }
        if (rows.length === 0)
            return null;
        daysHtml = sectionHtml("Booked days", rows);
        if (bikeRows.length > 0 && config.bikeItems.length > 0) {
            bikeHtml = `<div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 16px 0 0 0;">
              <h3 style="margin: 0 0 6px 0; color: #2d5016;">${escapeHtml(config.bikeTitle)}</h3>
              <p style="margin: 0; font-size: 14px; color: #555;">${escapeHtml(bikeRows.join("; "))}</p>
              ${listHtml(config.bikeItems)}
            </div>`;
        }
    }
    const body = `
            ${config.intro ? `<p>${escapeHtml(config.intro)}</p>` : ""}
            ${daysHtml}
            ${extrasHtml}
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px;">
              ${sections.map((section) => sectionHtml(section.title || "What to carry", section.items)).join("")}
              ${program === "kenyan-experiences" ? sectionHtml("Also for this trip", (input.circuit && config.tripExtras[input.circuit]) || []) : ""}
            </div>
            ${config.note ? `<p style="margin: 16px 0 0 0; padding: 10px; background-color: #fff3cd; border-left: 4px solid #ffc107; border-radius: 4px;">${escapeHtml(config.note)}</p>` : ""}
            ${bikeHtml}
            ${greenBox("Please remember", config.closing)}`;
    return { subject: config.subject, html: packingShell("What to Pack & Prepare", input.title, input.parentName, body) };
};
/** A short reminder email, or null when that sending time is off or has no message. */
const buildPackingReminder = (input) => {
    const reminder = input.reminder;
    if (!reminder || !reminder.enabled || !reminder.message.trim())
        return null;
    const label = dayLabel(input.day);
    const values = {
        parent_name: String(input.parentName ?? "").trim() || "Parent",
        program: String(input.title ?? "").trim() || "your booking",
        date: label,
        day: label.split(" ")[0] || "",
        feedback_link: String(input.feedbackLink ?? "").trim(),
    };
    const fill = (text) => text.replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match));
    const message = fill(reminder.message).trim();
    const paragraphs = [message, String(input.bikeLine ?? "").trim()].filter(Boolean);
    const body = paragraphs
        .map((text) => `<p>${escapeHtml(text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>').replace(/\n/g, "<br>")}</p>`)
        .join("");
    return {
        subject: fill(reminder.subject),
        html: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">${body}<p>The Amuse team</p><p style="font-size: 13px; color: #555;">info@amusekenya.co.ke | +254 114 705 763</p></body></html>`,
    };
};
/**
 * Which reminders a booking is due on a given Kenya day, with the session day each is about.
 * A cancelled booking is due nothing. Experiences count from the first preferred date; the
 * day-after message counts from the last one.
 */
const dueReminders = (booking, reminders, today) => {
    if (String(booking.status ?? "").toLowerCase() === "cancelled")
        return [];
    const isTrip = booking.type === "kenyan-experiences";
    const days = isTrip
        ? Array.from(new Set((booking.preferredDates || []).map(kenyaDayOf).filter(Boolean))).sort()
        : Array.from(new Set((booking.children || []).flatMap(childDays))).sort();
    if (days.length === 0)
        return [];
    const due = [];
    Object.keys(reminders).forEach((kind) => {
        const reminder = reminders[kind];
        if (!reminder?.enabled || !reminder.message.trim())
            return;
        const target = shiftDay(today, REMINDER_OFFSETS[kind]);
        const candidates = !isTrip ? days : kind === "dayAfter" ? [days[days.length - 1]] : [days[0]];
        if (candidates.includes(target))
            due.push({ kind, day: target });
    });
    return due;
};
return { PACKING_CAMP_TYPES, PACKING_PROGRAMS, kenyaTodayKey, normalizeCampReminders, normalizeProgramPackingConfig, buildPackingReminder, dueReminders, isProgramBikeDay, isPackingProgram };
})();
// END GENERATED PACKING EMAIL

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-secret",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const PAGE = 500;
const MAX_SENDS_PER_RUN = 120;
const EVENING_HOUR = 18;
const DAILY_HOUR = 9;
const SENDER = "Amuse Kenya <info@amusekenya.co.ke>";
const PROGRAM_TITLES: Record<string, string> = {
  homeschooling: "Homeschool",
  "weekend-tamasha": "Weekend Tamasha",
  "little-forest": "Little Forest Explorers",
  "kenyan-experiences": "your Kenyan Experience",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!supabaseUrl || !serviceKey || !resendKey) return json({ error: "Not configured" }, 500);

    // Only the scheduler (which holds the service key) may trigger reminders.
    const provided = req.headers.get("x-internal-secret") || req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!provided || provided !== serviceKey) return json({ error: "Unauthorized" }, 401);

    const supabase = createClient(supabaseUrl, serviceKey);
    const resend = new Resend(resendKey);
    const now = new Date();
    const today: string = kenyaTodayKey(now);
    const hour = (now.getUTCHours() + 3) % 24;
    const allowed = (kind: string) => (kind === "eveningBefore" ? hour >= EVENING_HOUR : hour >= DAILY_HOUR);

    // Saved settings per camp or programme, read once per run.
    const settings = new Map<string, { reminders: any; program: any | null }>();
    const settingsFor = async (type: string) => {
      if (settings.has(type)) return settings.get(type)!;
      const isProgram = isPackingProgram(type);
      const { data, error } = await supabase
        .from("content_items")
        .select("metadata")
        .eq("content_type", isProgram ? "experience_page" : "camp_form")
        .eq("slug", isProgram ? `${type}-page` : `${type}-form`)
        .eq("status", "published")
        .maybeSingle();
      if (error) throw new Error(`Could not read settings for ${type}: ${error.message}`);
      const metadata = (data as any)?.metadata;
      const program = isProgram ? normalizeProgramPackingConfig(metadata?.pageConfig?.packingEmail, type) : null;
      const entry = {
        program,
        reminders: program ? program.reminders : normalizeCampReminders(metadata?.formConfig?.emailContent?.packing),
      };
      settings.set(type, entry);
      return entry;
    };

    interface Booking { id: string; type: string; email: string; parentName: string; status?: string; children?: any[]; preferredDates?: unknown[] }
    const bookings: Booking[] = [];

    // Day bookings: only those with a session tomorrow can be due (evening-before is their only reminder).
    if (allowed("eveningBefore")) {
      const tomorrow = new Date(Date.parse(`${today}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await supabase
          .from("camp_registrations")
          .select("id, camp_type, email, parent_name, status, children")
          .in("camp_type", [...PACKING_CAMP_TYPES, ...PACKING_PROGRAMS])
          .neq("status", "cancelled")
          .contains("children", JSON.stringify([{ selectedDates: [tomorrow] }]))
          .order("id")
          .range(from, from + PAGE - 1);
        if (error) throw new Error(`Could not read bookings: ${error.message}`);
        (data || []).forEach((row: any) =>
          bookings.push({ id: String(row.id), type: row.camp_type, email: row.email, parentName: row.parent_name, status: row.status, children: row.children }));
        if (!data || data.length < PAGE) break;
      }
    }

    // Experiences: recent requests, matched on their preferred dates.
    if (hour >= DAILY_HOUR) {
      const since = new Date(now.getTime() - 550 * 86_400_000).toISOString();
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await supabase
          .from("kenyan_experiences_registrations")
          .select("id, email, parent_leader, status, preferred_dates")
          .neq("status", "cancelled")
          .gte("created_at", since)
          .order("id")
          .range(from, from + PAGE - 1);
        if (error) throw new Error(`Could not read Experiences bookings: ${error.message}`);
        (data || []).forEach((row: any) =>
          bookings.push({ id: String(row.id), type: "kenyan-experiences", email: row.email, parentName: row.parent_leader, status: row.status, preferredDates: Array.isArray(row.preferred_dates) ? row.preferred_dates : [] }));
        if (!data || data.length < PAGE) break;
      }
    }

    let sent = 0;
    let skipped = 0;
    let failed = 0;
    for (const booking of bookings) {
      if (sent >= MAX_SENDS_PER_RUN) break;
      if (!booking.email) continue;
      const { reminders, program } = await settingsFor(booking.type);
      const due = dueReminders(booking, reminders, today).filter((entry: any) => allowed(entry.kind));
      for (const entry of due) {
        const bikeDay = entry.kind === "eveningBefore" && program
          ? (booking.children || []).some((child: any) =>
              Array.isArray(child?.selectedDates) && child.selectedDates.includes(entry.day) && isProgramBikeDay(booking.type, program, child, entry.day))
          : false;
        const email = buildPackingReminder({
          reminder: reminders[entry.kind],
          parentName: booking.parentName,
          title: PROGRAM_TITLES[booking.type] || "camp",
          day: entry.day,
          bikeLine: bikeDay ? program.reminderBikeLine : "",
          feedbackLink: program?.feedbackLink,
        });
        if (!email) continue;

        // Claim the reminder first: the unique key rejects a second claim from a retry or overlapping run.
        const claim = { registration_id: booking.id, kind: entry.kind, session_date: entry.day };
        const { error: claimError } = await supabase.from("packing_reminder_log").insert(claim);
        if (claimError) {
          if ((claimError as any).code === "23505") { skipped++; continue; }
          throw new Error(`Could not record reminder: ${claimError.message}`);
        }
        const release = () => supabase.from("packing_reminder_log").delete().match(claim);

        const { data: suppression } = await supabase.from("email_suppressions").select("email").eq("email", booking.email).maybeSingle();
        if (suppression) { skipped++; continue; }

        try {
          const response = await resend.emails.send({ from: SENDER, to: [booking.email], subject: email.subject, html: email.html });
          if (response.error) throw new Error(JSON.stringify(response.error));
          sent++;
          const messageId = response.data?.id || `resend-reminder-${Date.now()}`;
          const { error: trackError } = await supabase.from("email_deliveries").insert({
            email: booking.email,
            message_id: messageId,
            recipient_type: "registration",
            email_type: "transactional",
            subject: email.subject,
            status: "sent",
            postmark_data: { provider: "resend", message_id: messageId, notification_type: `packing_reminder_${entry.kind}` },
            sent_at: new Date().toISOString(),
          });
          if (trackError) console.error("Error tracking reminder:", trackError);
        } catch (sendError) {
          failed++;
          console.error("Reminder not sent, will retry next run:", sendError);
          await release();
        }
        // Stay under the email provider's rate limit.
        await new Promise((resolve) => setTimeout(resolve, 550));
      }
    }

    return json({ success: true, today, hour, checked: bookings.length, sent, skipped, failed });
  } catch (error) {
    console.error("send-packing-reminders failed:", error);
    return json({ error: error instanceof Error ? error.message : "Unknown error" }, 500);
  }
});
