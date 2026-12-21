import { describe, expect, test } from "bun:test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  buildPackingReminder,
  buildProgramPackingEmail,
  defaultPackingConfig,
  defaultProgramPackingConfig,
  dueReminders,
  kenyaDayOf,
  normalizeCampReminders,
  normalizePackingConfig,
  normalizeProgramPackingConfig,
} from "../../supabase/functions/send-confirmation-email/packingList";

const today = "2027-01-04"; // Monday
const WED = "2027-01-06";
const FRI = "2027-01-08";
const SAT = "2027-01-09";

describe("programme packing emails", () => {
  test("Homeschool: every booking gets the list and rain note; only a Friday adds the bike block", () => {
    const config = defaultProgramPackingConfig("homeschooling");
    const wednesday = buildProgramPackingEmail({ program: "homeschooling", config, today, children: [{ childName: "Amani", selectedDates: [WED] }] })!;
    expect(wednesday.html).toContain("Raincoat and gumboots");
    expect(wednesday.html).toContain("activities move under our tents");
    expect(wednesday.html).not.toContain("Biking day!");
    const friday = buildProgramPackingEmail({ program: "homeschooling", config, today, children: [{ childName: "Amani", selectedDates: [WED, FRI] }] })!;
    expect(friday.html).toContain("Biking day!");
    expect(friday.html).toContain("Amani: Fri 8 Jan");
    expect(friday.html).toContain("KES 580 per bike");
  });

  test("Weekend Tamasha: the bike block shows only for a child booked on Bike training", () => {
    const config = defaultProgramPackingConfig("weekend-tamasha");
    const plain = buildProgramPackingEmail({
      program: "weekend-tamasha", config, today,
      children: [{ childName: "Zuri", selectedDates: [SAT], selectedActivities: { [SAT]: ["Weekend Tamasha", "Adult: Archery"] } }],
    })!;
    expect(plain.html).toContain("Snacks or a picnic");
    expect(plain.html).not.toContain("Biking day!");
    const biking = buildProgramPackingEmail({
      program: "weekend-tamasha", config, today,
      children: [{ childName: "Zuri", selectedDates: [SAT], selectedActivities: { [SAT]: ["Bike training"] } }],
    })!;
    expect(biking.html).toContain("Biking day!");
  });

  test("Experiences: coast adds swimwear, cold sites add warm layers, Mara adds nothing", () => {
    const config = defaultProgramPackingConfig("kenyan-experiences");
    const build = (circuit: string) => buildProgramPackingEmail({ program: "kenyan-experiences", config, today, circuit, preferredDates: ["2027-02-10"] })!.html;
    expect(build("coast")).toContain("Swimwear");
    expect(build("coast")).not.toContain("Thermal layers");
    expect(build("mt-kenya")).toContain("Thermal layers");
    expect(build("western")).toContain("Heavy jacket");
    expect(build("mara")).not.toContain("Also for this trip");
    expect(build("mara")).toContain("Sleeping bag");
    expect(build("mara")).toContain("Please complete before departure");
  });

  test("Little Forest starts switched off and empty, and an empty list never sends even when switched on", () => {
    const config = defaultProgramPackingConfig("little-forest");
    expect(config.enabled).toBe(false);
    expect(config.reminders.eveningBefore?.enabled).toBe(false);
    const children = [{ childName: "Lulu", selectedDates: [WED] }];
    expect(buildProgramPackingEmail({ program: "little-forest", config, today, children })).toBeNull();
    expect(buildProgramPackingEmail({ program: "little-forest", config: { ...config, enabled: true }, today, children })).toBeNull();
    const filled = { ...config, enabled: true, sections: [{ title: "What to carry", items: ["Water bottle"] }] };
    expect(buildProgramPackingEmail({ program: "little-forest", config: filled, today, children })!.html).toContain("Water bottle");
  });

  test("no email for a same-day walk-in, a past booking, a switched-off list or another programme", () => {
    const config = defaultProgramPackingConfig("homeschooling");
    const children = [{ childName: "Amani", selectedDates: [today, "2026-12-30"] }];
    expect(buildProgramPackingEmail({ program: "homeschooling", config, today, children })).toBeNull();
    const upcoming = [{ childName: "Amani", selectedDates: [WED] }];
    expect(buildProgramPackingEmail({ program: "homeschooling", config: { ...config, enabled: false }, today, children: upcoming })).toBeNull();
    expect(buildProgramPackingEmail({ program: "parties", config, today, children: upcoming })).toBeNull();
    expect(buildProgramPackingEmail({ program: "kenyan-experiences", config: defaultProgramPackingConfig("kenyan-experiences"), today, preferredDates: ["2026-12-01"] })).toBeNull();
  });

  test("saved wording wins, malformed settings fall back to defaults, and names are escaped", () => {
    const saved = normalizeProgramPackingConfig({ sections: [{ title: "Bring", items: ["Kite", " "] }], bikeWeekdays: ["wednesday"], reminders: { eveningBefore: { enabled: false } } }, "homeschooling");
    expect(saved.sections).toEqual([{ title: "Bring", items: ["Kite"] }]);
    expect(saved.bikeWeekdays).toEqual(["Wed"]);
    expect(saved.reminders.eveningBefore?.enabled).toBe(false);
    expect(saved.reminders.eveningBefore?.message).toContain("see you tomorrow");
    expect(normalizeProgramPackingConfig("broken", "homeschooling")).toEqual(defaultProgramPackingConfig("homeschooling"));
    expect(normalizeProgramPackingConfig({ sections: "x", reminders: 5 }, "weekend-tamasha")).toEqual(defaultProgramPackingConfig("weekend-tamasha"));
    const email = buildProgramPackingEmail({ program: "homeschooling", config: saved, today, parentName: "<b>Mum</b>", children: [{ childName: "<script>", selectedDates: [WED] }] })!;
    expect(email.html).not.toContain("<script>");
    expect(email.html).not.toContain("<b>Mum</b>");
    expect(email.html).toContain("Biking day!"); // Wednesday is now the bike day
  });

  test("a timestamp saved by the Experiences form is read as its Kenya day", () => {
    expect(kenyaDayOf({ date: "2027-01-07T21:00:00.000Z" })).toBe("2027-01-08");
    expect(kenyaDayOf("2027-01-08")).toBe("2027-01-08");
    expect(kenyaDayOf("not a date")).toBe("");
  });
});

describe("sending times", () => {
  const homeschool = defaultProgramPackingConfig("homeschooling");
  const booking = { type: "homeschooling", status: "active", children: [{ selectedDates: [WED, FRI] }, { selectedDates: [FRI] }] };

  test("starting switches match what the owner approved", () => {
    expect(homeschool.reminders.eveningBefore?.enabled).toBe(true);
    expect(defaultProgramPackingConfig("weekend-tamasha").reminders.eveningBefore?.enabled).toBe(true);
    expect(defaultPackingConfig("end-year").enabled).toBe(true);
    expect(defaultPackingConfig("end-year").reminders?.eveningBefore?.enabled).toBe(false);
    const trip = defaultProgramPackingConfig("kenyan-experiences");
    expect(trip.enabled).toBe(true);
    expect(Object.keys(trip.reminders).sort()).toEqual(["dayAfter", "days14", "days3", "eveningBefore"]);
    expect(Object.values(trip.reminders).every((reminder) => reminder!.enabled === false)).toBe(true);
    expect(Object.keys(homeschool.reminders)).toEqual(["eveningBefore"]);
  });

  test("one evening-before reminder per booked day, only on the evening before", () => {
    expect(dueReminders(booking, homeschool.reminders, "2027-01-05")).toEqual([{ kind: "eveningBefore", day: WED }]);
    expect(dueReminders(booking, homeschool.reminders, "2027-01-07")).toEqual([{ kind: "eveningBefore", day: FRI }]);
    expect(dueReminders(booking, homeschool.reminders, "2027-01-06")).toEqual([]);
  });

  test("a switched-off time, a blank message or a cancelled booking sends nothing", () => {
    const off = { eveningBefore: { ...homeschool.reminders.eveningBefore!, enabled: false } };
    expect(dueReminders(booking, off, "2027-01-05")).toEqual([]);
    const blank = { eveningBefore: { ...homeschool.reminders.eveningBefore!, message: "  " } };
    expect(dueReminders(booking, blank, "2027-01-05")).toEqual([]);
    expect(dueReminders({ ...booking, status: "cancelled" }, homeschool.reminders, "2027-01-05")).toEqual([]);
    expect(buildPackingReminder({ reminder: off.eveningBefore, day: WED })).toBeNull();
  });

  test("each Experiences time can be switched on alone and counts from the preferred dates", () => {
    const trip = defaultProgramPackingConfig("kenyan-experiences");
    const request = { type: "kenyan-experiences", status: "pending", preferredDates: [{ date: "2027-03-20" }, { date: "2027-03-22" }] };
    expect(dueReminders(request, trip.reminders, "2027-03-06")).toEqual([]);
    const on = (key: "days14" | "days3" | "eveningBefore" | "dayAfter") => ({ ...trip.reminders, [key]: { ...trip.reminders[key]!, enabled: true } });
    expect(dueReminders(request, on("days14"), "2027-03-06")).toEqual([{ kind: "days14", day: "2027-03-20" }]);
    expect(dueReminders(request, on("days14"), "2027-03-17")).toEqual([]);
    expect(dueReminders(request, on("days3"), "2027-03-17")).toEqual([{ kind: "days3", day: "2027-03-20" }]);
    expect(dueReminders(request, on("eveningBefore"), "2027-03-19")).toEqual([{ kind: "eveningBefore", day: "2027-03-20" }]);
    expect(dueReminders(request, on("eveningBefore"), "2027-03-21")).toEqual([]);
    expect(dueReminders(request, on("dayAfter"), "2027-03-23")).toEqual([{ kind: "dayAfter", day: "2027-03-22" }]);
  });

  test("reminder wording fills in the names, adds the bike line and escapes typed text", () => {
    const email = buildPackingReminder({
      reminder: homeschool.reminders.eveningBefore, parentName: "Wanjiru <x>", title: "Homeschool", day: FRI, bikeLine: homeschool.reminderBikeLine,
    })!;
    expect(email.subject).toBe("See you tomorrow at Homeschool");
    expect(email.html).toContain("Hi Wanjiru &lt;x&gt;, see you tomorrow at 9:00 AM for Homeschool!");
    expect(email.html).toContain("hire a bike at the forest for KES 580");
    const feedback = buildPackingReminder({
      reminder: { enabled: true, subject: "Thanks", message: "Feedback: {feedback_link}" }, day: FRI, feedbackLink: "https://example.com/f",
    })!;
    expect(feedback.html).toContain('<a href="https://example.com/f">');
  });

  test("camp settings saved before reminders existed keep their on-booking switch and gain the reminder switched off", () => {
    const saved = normalizePackingConfig({ enabled: false, everydayItems: ["Kite"] }, "end-year");
    expect(saved.enabled).toBe(false);
    expect(saved.reminders?.eveningBefore?.enabled).toBe(false);
    expect(normalizeCampReminders({ reminders: { eveningBefore: { enabled: true, message: "See you" } } }).eveningBefore).toMatchObject({ enabled: true, message: "See you" });
  });

  test("the reminder function bundles as a single uploaded file", async () => {
    const directory = await mkdtemp(join(tmpdir(), "packing-reminders-"));
    try {
      const entry = join(directory, "index.ts");
      await writeFile(entry, await readFile(new URL("../../supabase/functions/send-packing-reminders/index.ts", import.meta.url), "utf8"));
      const result = await Bun.build({ entrypoints: [entry], target: "browser", external: ["https://*", "npm:*"], write: false });
      expect(result.logs.filter((log) => log.level === "error")).toEqual([]);
      expect(result.success).toBe(true);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
