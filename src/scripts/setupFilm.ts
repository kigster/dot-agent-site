import { stagger } from "motion";
import { animate, pause, travel, type Playable } from "./motionKit";

type Side = "right" | "left" | "up" | "down";

/** What of an arrow is cut away before it is drawn: all but its tail. */
const undrawn: Record<Side, string> = {
  right: "inset(-1em 100% -1em 0)",
  left: "inset(-1em 0 -1em 100%)",
  down: "inset(0 -5em 100% -5em)",
  up: "inset(100% -5em 0 -5em)",
};
const drawn: Record<Side, string> = {
  right: "inset(-1em 0% -1em 0)",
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

  /** Brings up a screen, still empty, and gives its lines. */
  const open = (name: string): HTMLElement[] => {
    only(scenes, "scene", name);
    const lines = [...one(`[data-scene="${name}"]`).querySelectorAll<HTMLElement>("p.line")];
    lines.forEach((line) => (line.style.opacity = "0"));
    return lines;
  };

  const type = async (line: HTMLElement) => {
    await animate(
      line,
      { opacity: [1, 1], clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
      { duration: Math.min(0.25 + line.textContent!.length * 0.016, 0.9), ease: "linear" },
    );
    await pause(150);
  };
  const answer = (line: HTMLElement) => animate(line, { opacity: [0, 1] }, { duration: 0.2 });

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
    const [command, done] = open("gem");
    await type(command);
    await Promise.all([answer(done), appear(node("gem"))]);
    await pause(500);
  };

  const generate = async () => {
    const [command, profile, repository] = open("generate");
    await type(command);
    await draw("creates");
    await Promise.all([answer(profile), appear(node("profile"))]);
    await pause(250);
    await Promise.all([answer(repository), appear(node("github"))]);
    await pause(700);
  };

  /** The cursor walks down the list, which scrolls under it; what it marks flies into the profile. */
  const configure = async () => {
    const [command] = open("configure");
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
        flights.push(fly(choice.querySelector("b")!.textContent!, choice, node("profile")));
        await pause(350);
      } else await pause(130);
    }
    await Promise.all(flights);
    await pause(200);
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
    await animate(names, { opacity: [0, 1] }, { delay: stagger(0.12), duration: 0.2 });
    await pause(1500);
  };

  const push = async () => {
    const [commit, send, done] = open("push");
    await type(commit);
    await type(send);
    await draw("push");
    await fly("configuration.yml", node("profile"), node("github"));
    await answer(done);
    await pause(700);
  };

  /** Real copies first, then one agent after the other gets its links to them. */
  const install = async () => {
    const [command, copies, ...links] = open("install");
    await type(command);
    await draw("install");
    await Promise.all([answer(copies), appear(node("agents"))]);
    await animate(held, { opacity: [0, 1], x: [-8, 0] }, { delay: stagger(0.25), duration: 0.3 });
    await pause(400);
    const codexLink = links.pop()!;
    await appear(node("claude"));
    await draw("claude");
    for (const link of links) await answer(link);
    await pause(400);
    await appear(node("codex"));
    await draw("codex");
    await answer(codexLink);
    await pause(900);
  };

  const anotherMachine = async () => {
    only(machines, "machine", "another");
    const [gem, clone, run, done] = open("another");
    await type(gem);
    await type(clone);
    await draw("clone");
    await type(run);
    await Promise.all([answer(done), appear(node("another"))]);
    await pause(1600);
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
      await anotherMachine();
    },
  };
}
