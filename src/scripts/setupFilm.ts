import { stagger } from "motion";
import { animate, pause, travel, type Playable } from "./motionKit";

type Side = "right" | "left" | "up" | "down";

/** What of an arrow is cut away before it is drawn: all but its tail. */
const undrawn: Record<Side, string> = {
  right: "inset(-2em 100% -1em -3em)",
  left: "inset(-1em 0 -1em 100%)",
  down: "inset(0 -5em 100% -5em)",
  up: "inset(100% -5em 0 -5em)",
};
const drawn: Record<Side, string> = {
  right: "inset(-2em 0% -1em -3em)",
  left: "inset(-1em 0 -1em 0%)",
  down: "inset(0 -5em 0% -5em)",
  up: "inset(0% -5em 0 -5em)",
};

/**
 * The film of the setup. Each scene is a screen of the terminal; the place or
 * the arrow it is about appears on the map while its command runs.
 */
export function setupFilm(root: HTMLElement): Playable {
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];
  const node = (name: string) => one(`[data-node="${name}"]`);
  const arrow = (name: string) => one(`[data-arrow="${name}"]`);
  const scenes = all("[data-scene]");
  const machines = all("[data-machine]");
  const held = all(".node--agents li");
  const choices = all(".choices li");
  const choiceList = one(".choices ul");
  const chip = one(".film__chip");

  const only = (elements: HTMLElement[], key: "scene" | "machine", name: string) =>
    elements.forEach((element) => {
      element.dataset.state = element.dataset[key] === name ? "on" : "off";
    });

  /** Brings up a screen, still empty, and gives its lines by what they are. */
  const open = (name: string) => {
    only(scenes, "scene", name);
    const lines = [...one(`[data-scene="${name}"]`).querySelectorAll<HTMLElement>("p.line")];
    lines.forEach((line) => (line.style.opacity = "0"));
    const isCommand = (line: HTMLElement) => line.classList.contains("line--command");
    const isSaying = (line: HTMLElement) => line.classList.contains("line--says");
    return {
      commands: lines.filter(isCommand),
      sayings: lines.filter(isSaying),
      links: lines.filter((line) => line.dataset.agent),
      answers: lines.filter((line) => !isCommand(line) && !isSaying(line) && !line.dataset.agent),
    };
  };

  /** Scrolls the screen, as a terminal does, when a line would end below it. */
  const follow = async (line: HTMLElement) => {
    const scene = line.closest<HTMLElement>("[data-scene]")!;
    const screen = scene.parentElement!.getBoundingClientRect();
    const below = line.getBoundingClientRect().bottom + 8 - screen.bottom;
    if (below <= 0) return;
    const from = new DOMMatrix(getComputedStyle(scene).transform).m42;
    await animate(scene, { y: [from, from - below] }, { duration: 0.2, ease: "easeOut" });
  };

  const type = async (line: HTMLElement) => {
    await follow(line);
    await animate(
      line,
      { opacity: [1, 1], clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
      { duration: Math.min(0.25 + line.textContent!.length * 0.016, 0.9), ease: "linear" },
    );
    await pause(150);
  };
  const answer = async (line: HTMLElement) => {
    await follow(line);
    await animate(line, { opacity: [0, 1] }, { duration: 0.2 });
  };

  const appear = (place: HTMLElement) =>
    animate(place, { opacity: [0, 1], scale: [0.9, 1] }, { duration: 0.35, ease: "easeOut" });

  const draw = (name: string) => {
    const element = arrow(name);
    const side = getComputedStyle(element).getPropertyValue("--to").trim() as Side;
    return animate(
      element,
      { opacity: [1, 1], clipPath: [undrawn[side], drawn[side]] },
      { duration: 0.45, ease: "easeInOut" },
    );
  };

  /** Something that is received: the place swells for a moment. */
  const receive = (place: HTMLElement) =>
    animate(place, { scale: [1, 1.05, 1] }, { duration: 0.3 });

  /** A name flies from one place to another, its arrowhead pointing the way. */
  const fly = async (name: string, from: Element, to: HTMLElement) => {
    const own = chip.cloneNode(true) as HTMLElement;
    own.querySelector("b")!.textContent = name;
    const [start, end] = [from, to].map((element) => element.getBoundingClientRect());
    const across = end.left + end.width / 2 - start.left - start.width / 2;
    const down = end.top + end.height / 2 - start.top - start.height / 2;
    own.style.setProperty("--angle", `${Math.atan2(down, across)}rad`);
    root.append(own);
    await travel(own, from, to, root, 0.75);
    own.remove();
    await receive(to);
  };

  const installGem = async () => {
    const {
      commands: [command],
      answers: [done],
    } = open("gem");
    await type(command);
    await Promise.all([answer(done), appear(node("gem"))]);
    await pause(500);
  };

  const generate = async () => {
    const {
      commands: [command],
      answers: [profile, repository],
    } = open("generate");
    await type(command);
    await draw("creates");
    await Promise.all([answer(profile), appear(node("profile"))]);
    await pause(250);
    await Promise.all([answer(repository), appear(node("github"))]);
    await pause(700);
  };

  /** The cursor walks down the list, which scrolls under it; what it marks flies into the profile. */
  const configure = async () => {
    const [command] = open("configure").commands;
    choiceList.style.opacity = "0";
    await type(command);
    await animate(choiceList, { opacity: [0, 1] }, { duration: 0.2 });
    const row = choices[0].offsetHeight;
    const shown = Math.round(choiceList.parentElement!.clientHeight / row);
    const flights: Array<Promise<void>> = [];
    let top = 0;
    for (const [index, choice] of choices.entries()) {
      choices.forEach((other) => delete other.dataset.lit);
      choice.dataset.lit = "true";
      const next = Math.min(Math.max(top, index - shown + 3), choices.length - shown);
      if (next > top) {
        await animate(
          choiceList,
          { y: [-top * row, -next * row] },
          { duration: 0.16, ease: "easeOut" },
        );
        top = next;
      }
      if (choice.dataset.picks === "true") {
        await pause(150);
        choice.dataset.verdict = "picked";
        const name = choice.querySelector("b")!;
        flights.push(fly(name.textContent!, name, node("profile")));
        await pause(450);
      } else await pause(260);
    }
    await Promise.all(flights);
    await pause(1300);
  };

  /** The configuration they became, and what its filter lets through. */
  const showConfiguration = async () => {
    open("yaml");
    const scene = one("[data-scene='yaml']");
    const lines = [...scene.querySelectorAll<HTMLElement>("pre .line")];
    const names = all(".kept li");
    [...lines, ...names].forEach((element) => (element.style.opacity = "0"));
    await animate(lines, { opacity: [0, 1] }, { delay: stagger(0.12), duration: 0.2 });
    await pause(300);
    await follow(names.at(-1)!);
    await animate(names, { opacity: [0, 1] }, { delay: stagger(0.12), duration: 0.2 });
    await pause(3500);
  };

  const push = async () => {
    const {
      commands: [send],
      answers: [done],
    } = open("push");
    await type(send);
    await draw("push");
    await fly("configuration.yml", node("profile"), node("github"));
    await answer(done);
    await pause(700);
  };

  /** Real copies first, then one agent after the other gets its links to them. */
  const install = async () => {
    const {
      commands: [command],
      answers: [copies],
      sayings: [saying],
      links,
    } = open("install");
    const agents = new Set(links.map((link) => link.dataset.agent!));
    await type(command);
    await draw("install");
    await Promise.all([answer(copies), appear(node("agents"))]);
    await animate(held, { opacity: [0, 1], x: [-8, 0] }, { delay: stagger(0.25), duration: 0.3 });
    await pause(1300);
    await answer(saying);
    await pause(2000);
    for (const agent of agents) {
      await appear(node(agent));
      await draw(agent);
      for (const link of links) if (link.dataset.agent === agent) await answer(link);
      await pause(200);
    }
    await pause(600);
  };

  /** `dota install` writes the commits it installed into the profile, and offers to push them. */
  const record = async () => {
    const {
      sayings: [saying],
      answers: [question, done],
    } = open("record");
    await answer(saying);
    await pause(900);
    await answer(question);
    await pause(600);
    await draw("push");
    await fly("source-commits.csv", node("profile"), node("github"));
    await answer(done);
    await pause(1000);
  };

  /** Hooks are no links: each agent keeps them in its own settings. */
  const addHooks = async () => {
    const {
      sayings: [saying],
      commands: [command],
      answers: [done],
    } = open("hooks");
    await answer(saying);
    await pause(700);
    await type(command);
    await answer(done);
    await Promise.all(all("[data-hooks]").map(receive));
    await pause(1300);
  };

  const anotherMachine = async () => {
    only(machines, "machine", "another");
    const {
      commands: [gem, clone, run],
      answers: [done],
    } = open("another");
    await type(gem);
    await type(clone);
    await draw("clone");
    await type(run);
    await Promise.all([answer(done), appear(node("another"))]);
    await pause(1300);
  };

  return {
    rewind() {
      [...all("[data-node], [data-arrow]"), ...held].forEach(
        (element) => (element.style.opacity = "0"),
      );
      choices.forEach((choice) => {
        delete choice.dataset.lit;
        delete choice.dataset.verdict;
      });
      only(machines, "machine", "first");
      open("gem");
    },
    async play() {
      await installGem();
      await generate();
      await configure();
      await showConfiguration();
      await push();
      await install();
      await record();
      await addHooks();
      await anotherMachine();
    },
  };
}
