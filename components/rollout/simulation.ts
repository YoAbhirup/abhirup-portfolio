// A browser version of my rolling-deploy project. It keeps that project's rules (which server goes first, what
// counts as healthy, when to stop) but stretches the waits, so a release is slow enough to follow.
// Rolling back by hand is extra: the original only rolls back by itself.

export const SERVERS = 12;
export const FIRST_TO_UPDATE = 5;
/** How long a request takes to reach its server, in milliseconds. */
export const TRAVEL = 700;

const TICK = 10;
const BATCH = 2;
const REQUESTS_PER_SECOND = 120;
const PAUSE_WHEN_DOWN = 150;
const BOOT = 300;
const BETWEEN_CHECKS = 320;
const STAGGER = 160;
const SHOW_FAILURE = 1500;
const GOOD_CHECKS_NEEDED = 2;
const BAD_CHECKS_ALLOWED = 3;

/** An obvious bug crashes every order. A sneaky one only crashes orders of five items. */
export type Bug = "obvious" | "sneaky";

interface Version {
  number: number;
  bug: Bug | null;
}

export interface Server {
  version: Version;
  state: "live" | "draining" | "down" | "starting" | "failed";
  /** Requests on their way to this server. */
  active: number;
  checks: boolean[];
}

export interface Request {
  server: number;
  sentAt: number;
  items: number;
}

export interface Phase {
  name: "ready" | "first" | "failed" | "restoring" | "caught" | "rolling" | "shipped" | "broken" | "undoing" | "undone";
  version: number;
  previous: number;
  bug: Bug | null;
  checked: boolean;
  updated: number;
  failed: number;
  total: number;
}

export const FIRST_PHASE: Phase = {
  name: "ready",
  version: 42,
  previous: 42,
  bug: null,
  checked: true,
  updated: 0,
  failed: 0,
  total: 0,
};

const RESTING = new Set<Phase["name"]>(["ready", "caught", "shipped", "undone"]);

/** Whether a new version can be shipped: nothing is in progress and the live version works. */
export const canShip = (phase: Phase) => RESTING.has(phase.name);

const succeeds = (version: Version, items: number) =>
  version.bug === null || (version.bug === "sneaky" && items !== 5);

// Each task yields what it's waiting for, and carries on once that's true.
type Condition = () => boolean;
type Task<Result = void> = Generator<Condition, Result, void>;

interface Running {
  task: Task;
  until: Condition;
  done: boolean;
}

export class Rollout {
  time = 0;
  requests: Request[] = [];
  /** Requests that have just failed, so they can be drawn. */
  failures: { server: number; at: number }[] = [];
  /** Counted since the last release began. */
  failed = 0;
  total = 0;
  servers: Server[];
  private phase = FIRST_PHASE;
  private live: Version = { number: FIRST_PHASE.version, bug: null };
  private lastGood = this.live;
  private latest = this.live.number;
  private tasks: Running[] = [];
  private carried = 0;
  private due = 0;
  private sent = 0;
  private next = 0;
  private readonly onPhase: (phase: Phase) => void;

  constructor(onPhase: (phase: Phase) => void) {
    this.onPhase = onPhase;
    this.servers = Array.from({ length: SERVERS }, () => ({ version: this.live, state: "live", active: 0, checks: [] }));
  }

  ship(bug: Bug | null, checked: boolean) {
    if (!canShip(this.phase)) return;
    this.failed = 0;
    this.total = 0;
    this.start(this.release({ number: ++this.latest, bug }, checked));
  }

  rollBack() {
    if (this.phase.name === "broken") this.start(this.undo());
  }

  advance(milliseconds: number) {
    this.carried += milliseconds;
    for (; this.carried >= TICK; this.carried -= TICK) this.tick();
  }

  private tick() {
    this.time += TICK;
    for (this.due += (REQUESTS_PER_SECOND * TICK) / 1000; this.due >= 1; this.due--) this.send();
    while (this.requests.length > 0 && this.requests[0].sentAt + TRAVEL <= this.time) this.answer(this.requests.shift()!);
    this.failures = this.failures.filter(({ at }) => this.time - at < 600);

    for (const entry of [...this.tasks]) this.resume(entry);
    this.tasks = this.tasks.filter((entry) => !entry.done);
  }

  /* --------------------------------- Traffic -------------------------------- */

  /** The load balancer: takes servers in turn, skipping any that are out of service. */
  private send() {
    const items = 1 + (this.sent++ % 5);
    for (let tried = 0; tried < SERVERS; tried++) {
      const index = this.next++ % SERVERS;
      const server = this.servers[index];
      if (server.state !== "live") continue;
      server.active++;
      this.requests.push({ server: index, sentAt: this.time, items });
      return;
    }
    this.total++;
    this.failed++;
  }

  private answer({ server: index, items }: Request) {
    const server = this.servers[index];
    server.active--;
    this.total++;
    if (succeeds(server.version, items)) return;
    this.failed++;
    this.failures.push({ server: index, at: this.time });
  }

  /* -------------------------------- Deploying ------------------------------- */

  /** Runs a task up to its first wait straight away, so a second click can't start another release. */
  private start(task: Task): Condition {
    const entry: Running = { task, until: () => true, done: false };
    this.tasks.push(entry);
    this.resume(entry);
    return () => entry.done;
  }

  private resume(entry: Running) {
    while (!entry.done && entry.until()) {
      const step = entry.task.next();
      if (step.done) entry.done = true;
      else entry.until = step.value;
    }
  }

  private wait(milliseconds: number): Condition {
    const until = this.time + milliseconds;
    return () => this.time >= until;
  }

  private setPhase(change: Partial<Phase>) {
    this.phase = { ...this.phase, ...change, failed: this.failed, total: this.total };
    this.onPhase(this.phase);
  }

  /** Swaps the version on one server. Returns false if it never became healthy. */
  private *replace(server: Server, version: Version, checked: boolean): Task<boolean> {
    server.state = "draining";
    yield () => server.active === 0;
    server.state = "down";
    yield this.wait(PAUSE_WHEN_DOWN);
    server.version = version;
    server.checks = [];
    server.state = "starting";
    yield this.wait(BOOT);

    for (let good = 0, bad = 0; checked && good < GOOD_CHECKS_NEEDED; ) {
      yield this.wait(BETWEEN_CHECKS);
      // Like the original's /health, this only prices an order of one item.
      const ok = succeeds(version, 1);
      server.checks = [...server.checks, ok];
      good = ok ? good + 1 : 0;
      bad = ok ? 0 : bad + 1;
      if (bad === BAD_CHECKS_ALLOWED) {
        server.state = "failed";
        return false;
      }
    }
    server.state = "live";
    return true;
  }

  private *replaceInPairs(servers: Server[], version: Version, checked: boolean, name: "rolling" | "undoing"): Task {
    const replaceOne = function* (this: Rollout, server: Server, delay: number): Task {
      yield this.wait(delay);
      yield* this.replace(server, version, checked);
      this.setPhase({ name, updated: this.phase.updated + 1 });
    };
    for (let i = 0; i < servers.length; i += BATCH) {
      const finished = servers.slice(i, i + BATCH).map((s, k) => this.start(replaceOne.call(this, s, k * STAGGER)));
      yield () => finished.every((done) => done());
    }
  }

  private *release(version: Version, checked: boolean): Task {
    const previous = this.live;
    const first = this.servers[FIRST_TO_UPDATE];
    this.setPhase({ name: "first", version: version.number, previous: previous.number, bug: version.bug, checked, updated: 0 });

    if (!(yield* this.replace(first, version, checked))) {
      this.setPhase({ name: "failed" });
      yield this.wait(SHOW_FAILURE);
      this.setPhase({ name: "restoring" });
      yield* this.replace(first, previous, checked);
      this.setPhase({ name: "caught" });
      return;
    }

    this.setPhase({ name: "rolling", updated: 1 });
    yield* this.replaceInPairs(this.servers.filter((s) => s !== first), version, checked, "rolling");
    this.live = version;
    if (version.bug === null) this.lastGood = version;
    this.setPhase({ name: version.bug === null ? "shipped" : "broken" });
  }

  private *undo(): Task {
    const version = this.lastGood;
    this.setPhase({ name: "undoing", version: version.number, updated: 0 });
    yield* this.replaceInPairs(this.servers, version, this.phase.checked, "undoing");
    this.live = version;
    this.setPhase({ name: "undone" });
  }
}
