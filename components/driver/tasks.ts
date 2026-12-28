import { resume } from "@/lib/content";
import { isUsable, type Driver } from "./driver";
import { find } from "./locate";

export const SUGGESTIONS = ["Give me the tour", "Break the servers, then fix them", "Where are his skills?", "Open his GitHub"];

const REFUSED = "OK, I won't, and I won't try another way.";

/** Points at something while explaining it. */
async function show(driver: Driver, element: Element, text: string) {
  await driver.point(element);
  await driver.say(text);
  await driver.read(text);
}

async function tour(driver: Driver) {
  await driver.say("Follow my cursor. Scroll or press Esc to take over.");

  const race = find("Race it", { showing: true });
  if (race) {
    await show(driver, race, "First, Outlap. 100 cars learn to drive a track by crashing, and then you race the best one.");
    const draw = await driver.until(() => find("Draw a track"), 3);
    if (draw) await show(driver, draw, "You can draw the track yourself.");
  }
  const bug = find("Ship a sneaky bug");
  if (bug) await show(driver, bug, "This one is about safe deployments. The sneaky bug gets past the health checks.");

  const experience = find("Experience", { showing: true });
  const { role, company, dates } = resume.experience;
  if (experience) await show(driver, experience, `His job: ${role} at ${company}, ${dates}.`);

  const github = find("GitHub");
  if (github) {
    await driver.say("Last stop: his code. This leaves the page, so I'll ask first.");
    await driver.say((await driver.click(github)) ? "That's the tour." : `${REFUSED} That's the tour.`);
  }
}

async function breakServers(driver: Driver) {
  const within = document.querySelector("[aria-labelledby=rollout-title]");
  const ship = within && find("Ship a sneaky bug", { within });
  const rollBack = within && find("Roll back", { within });
  const count = within?.querySelector("[data-failed-count]");
  if (!ship || !rollBack || !count) return driver.say("I can't find the servers on this page.");

  if (!isUsable(rollBack)) {
    if (!isUsable(ship)) await driver.say("An update is already going out. I'll wait for it to finish.");
    const ready = await driver.until(() => isUsable(ship) || isUsable(rollBack), 30);
    if (!ready) return driver.say("That update still hasn't finished. If it's paused, press Resume and ask me again.");
  }
  if (isUsable(ship)) {
    await driver.say("I'll ship a bug that only crashes five-item orders.");
    await driver.click(ship);
    await driver.point(count, "Watch this number", true);
    const broken = await driver.until(() => isUsable(rollBack), 60);
    if (!broken) return driver.say("It's taking too long, so I'll leave it there.");
    const text = "Broken. The health check only orders one item, so it missed the bug.";
    await driver.say(text);
    await driver.read(text);
  } else {
    await driver.say("They're already broken. I'll fix them.");
  }

  await driver.click(rollBack);
  await driver.point(count, "Going back to the old version", true);
  const fixed = await driver.until(() => isUsable(ship), 60);
  await driver.say(fixed ? "Fixed. Every server is back on the version that works." : "The rollback is still running.");
}

async function pointAt(driver: Driver, name: string) {
  const element = find(name, { showing: true });
  if (!element) return driver.say("I can't find that here. Try “skills”, “experience” or “email”.");
  await driver.point(element);
  await driver.say("Here it is.");
}

async function clickOn(driver: Driver, name: string) {
  const element = find(name);
  if (!element) return pointAt(driver, name);
  if (!isUsable(element)) {
    await driver.point(element);
    return driver.say("Here it is, but it's switched off right now.");
  }
  await driver.say((await driver.click(element)) ? "Done." : REFUSED);
}

/** Matches a typed request to something it can do. Simple rules, no AI model. */
export function understand(request: string): (driver: Driver) => Promise<void> {
  const text = request
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^((please|can you|could you|would you|i want to|id like to|hey|hi) )+/, "");

  if (/\btour\b|\bshow me around\b/.test(text)) return tour;
  if (/\bpasswords?\b/.test(text)) return (driver) => driver.say("I never type passwords. You'd have to do that yourself.");

  // Before the rest, or the newsletter's email box would match too.
  const email = /\b(e?mail|contact|reach|hire)\b/.test(text) && !/\b(address|box|field)\b/.test(text);
  const shown = text.match(/^(?:where(?:s| is| are| can| do| did)?|show(?: me)?|find|point(?: at| to)?|go to|take me to|scroll to) (.+)/);
  if (shown) return (driver) => pointAt(driver, email ? "Email me" : shown[1]);
  if (/^(break|crash|kill|take down)\b/.test(text)) return breakServers;
  if (email) return (driver) => clickOn(driver, "Email me");

  const clicked = text.match(/^(?:click(?: on)?|press|tap|open|visit|push) (.+)/);
  if (clicked) return (driver) => clickOn(driver, clicked[1]);
  return (driver) => pointAt(driver, text);
}
