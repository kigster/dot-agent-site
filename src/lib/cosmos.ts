/**
 * A flight through stars. Where every star is depends on the time alone, so
 * the flight goes on from page to page, and the sky is the same for everyone.
 */
export interface Star {
  /** From the middle of the screen, in halves of its longer side. */
  x: number;
  y: number;
  /** In CSS pixels. */
  radius: number;
  /** 0 to 1: a star appears far away and is gone before it reaches the eye. */
  light: number;
  /** Which of the theme's star colours it has. */
  colour: number;
}

export interface Flight {
  stars: number;
  colours: number;
  /** How long a star takes from the far end to the eye, in seconds. */
  passage: number;
  seed: number;
}

/** How close a star comes, as a part of the way it started from. */
const NEAREST = 0.12;

/** Mulberry32: a small generator that gives the same numbers for the same seed. */
function numbersFrom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** The sky at a time in seconds; between two calls every star has come nearer. */
export function skyOf({ stars, colours, passage, seed }: Flight): (seconds: number) => Star[] {
  if (stars < 1 || colours < 1 || passage <= 0)
    throw new Error("a flight needs stars, colours and time");
  const next = numbersFrom(seed);
  const places = Array.from({ length: stars }, () => ({
    // Around the way ahead, never on it: such a star would only swell.
    angle: next() * 2 * Math.PI,
    distance: 0.06 + next() * 0.9,
    start: next(),
    size: 0.6 + next() * 0.7,
    colour: Math.floor(next() * colours),
  }));

  return (seconds) =>
    places.map(({ angle, distance, start, size, colour }) => {
      const way = (start + seconds / passage) % 1;
      const depth = 1 - way * (1 - NEAREST);
      const spread = distance / depth;
      return {
        x: Math.cos(angle) * spread,
        y: Math.sin(angle) * spread,
        radius: Math.min(size / depth ** 0.6, 2.2),
        light: Math.min(way / 0.25, (1 - way) / 0.12, 1),
        colour,
      };
    });
}
