import { FIRST_TO_UPDATE, SERVERS, TRAVEL, type Rollout } from "./simulation";

const STEEL = [201, 204, 212];
const NEW = [95, 212, 255];
const BAD = [255, 90, 60];
const DARK = "#0a0b0f";

const HUB_Y = 58;
const DROP = 70;

type Context = CanvasRenderingContext2D;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const css = (colour: number[], opacity = 1) => `rgba(${colour.map(Math.round).join()}, ${opacity})`;

/** What each server looks like right now, easing towards what the simulation says. */
export interface Look {
  drop: number;
  isNew: number;
  isBad: number;
  load: number;
  connected: number;
}

export const createLooks = (): Look[] =>
  Array.from({ length: SERVERS }, () => ({ drop: 0, isNew: 0, isBad: 0, load: 0, connected: 1 }));

function drawMark(c: Context, x: number, y: number, size: number, ok: boolean) {
  c.beginPath();
  if (ok) {
    c.moveTo(x - size, y);
    c.lineTo(x - size * 0.25, y + size * 0.75);
    c.lineTo(x + size, y - size * 0.75);
  } else {
    c.moveTo(x - size * 0.8, y - size * 0.8);
    c.lineTo(x + size * 0.8, y + size * 0.8);
    c.moveTo(x + size * 0.8, y - size * 0.8);
    c.lineTo(x - size * 0.8, y + size * 0.8);
  }
  c.stroke();
}

export function drawRollout(
  c: Context,
  width: number,
  height: number,
  rollout: Rollout,
  looks: Look[],
  /** Versions newer than this are drawn in blue. */
  previous: number,
  seconds: number,
  calm: boolean,
  font: string,
) {
  const { servers, requests, failures, time } = rollout;
  const padding = width < 600 ? 10 : 32;
  const pitch = (width - padding * 2) / SERVERS;
  const boxWidth = Math.min(58, pitch * 0.78);
  const top = height * 0.5;
  const boxHeight = height - top - 42;
  const radius = Math.min(12, boxWidth * 0.28);
  const hubX = width / 2;
  const centre = (i: number) => padding + pitch * (i + 0.5);
  const bend = (top - HUB_Y) * 0.55;

  c.clearRect(0, 0, width, height);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineCap = "round";
  c.lineJoin = "round";

  servers.forEach((server, i) => {
    const look = looks[i];
    const ease = (speed: number) => 1 - Math.exp(-seconds * speed);
    const serving = server.state === "live";
    look.drop += ((server.state === "down" ? 1 : serving || server.state === "draining" ? 0 : 0.12) - look.drop) * ease(12);
    look.isNew += ((server.version.number > previous ? 1 : 0) - look.isNew) * ease(12);
    const hurting = server.state === "failed" || (serving && server.version.bug === "obvious");
    look.isBad += ((hurting ? 1 : 0) - look.isBad) * ease(10);
    look.load += (clamp(server.active / 14) - look.load) * ease(3);
    look.connected += ((serving ? 1 : 0) - look.connected) * ease(9);

    c.strokeStyle = css(STEEL, 0.05 + look.connected * 0.17);
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(hubX, HUB_Y);
    c.bezierCurveTo(hubX, HUB_Y + bend, centre(i), top - bend, centre(i), top);
    c.stroke();
  });
  c.strokeStyle = css(STEEL, 0.22);
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(hubX, -4);
  c.lineTo(hubX, HUB_Y);
  c.stroke();

  if (!calm) {
    c.fillStyle = css(STEEL);
    for (const { server, sentAt, items } of requests) {
      const t = (time - sentAt) / TRAVEL;
      let x = hubX;
      let y = (HUB_Y * t) / 0.25;
      if (t > 0.25) {
        const s = ((t - 0.25) / 0.75) ** 1.2;
        const r = 1 - s;
        const across = r * r * r + 3 * r * r * s;
        x = hubX * across + centre(server) * (1 - across);
        y = r ** 3 * HUB_Y + 3 * r * r * s * (HUB_Y + bend) + 3 * r * s * s * (top - bend) + s ** 3 * top;
      }
      c.beginPath();
      c.arc(x + (items - 3) * 0.7, y, width < 600 ? 2 : 2.8, 0, Math.PI * 2);
      c.fill();
    }
  }

  c.fillStyle = "#f2f2f0";
  c.beginPath();
  c.roundRect(hubX - 26, HUB_Y - 9, 52, 18, 9);
  c.fill();
  c.fillStyle = css(STEEL, 0.75);
  c.font = `12px ${font}`;
  c.textAlign = "left";
  c.fillText("Load balancer", hubX + 36, HUB_Y);
  c.textAlign = "center";

  servers.forEach((server, i) => {
    const look = looks[i];
    const x = centre(i);
    const y = top + look.drop * DROP;
    const colour = mix(mix(STEEL, NEW, look.isNew), BAD, look.isBad);
    c.save();
    c.globalAlpha = (server.state === "draining" ? 0.5 : 1) * clamp(1.05 - look.drop);
    c.beginPath();
    c.roundRect(x - boxWidth / 2, y, boxWidth, boxHeight, radius);
    c.fillStyle = css(colour, 0.16);
    c.fill();
    c.strokeStyle = css(colour, 0.9);
    c.lineWidth = 1.5;
    c.stroke();
    c.clip();
    const fill = (boxHeight - 40) * look.load;
    c.fillStyle = css(colour, 0.45);
    c.fillRect(x - boxWidth / 2, y + boxHeight - fill, boxWidth, fill);

    c.fillStyle = "#f2f2f0";
    c.font = `600 ${boxWidth < 30 ? 11 : 16}px ${font}`;
    c.fillText(String(server.version.number), x, y + 20);
    c.strokeStyle = "#f2f2f0";
    c.lineWidth = boxWidth < 30 ? 2 : 3;
    if (server.state === "starting" || server.state === "failed") {
      server.checks.forEach((ok, k) => drawMark(c, x, y + 44 + k * 22, boxWidth < 30 ? 4 : 6, ok));
    }
    c.restore();
  });

  // Failed requests bounce off their server as red crosses.
  for (const { server, at } of failures) {
    const age = (time - at) / 600;
    const x = centre(server) + (calm ? 0 : (((at / 10) % 7) - 3) * 3 * age);
    const y = top - 8 - (calm ? 0 : 34 * age);
    c.globalAlpha = 1 - age;
    c.strokeStyle = DARK;
    c.lineWidth = 5;
    drawMark(c, x, y, 4.5, false);
    c.strokeStyle = css(BAD);
    c.lineWidth = 2.5;
    drawMark(c, x, y, 4.5, false);
  }
  c.globalAlpha = 1;

  c.fillStyle = css(STEEL, 0.75);
  c.font = `12px ${font}`;
  c.fillText("goes first", centre(FIRST_TO_UPDATE), height - 14);
}
