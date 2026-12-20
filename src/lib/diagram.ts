import { linkHorizontal } from "d3-shape";

/**
 * Geometry for the hero diagram: one horizontal Bézier link per symlink,
 * from its row on the left to the shared target, centred on the right.
 */
export interface DiagramGeometry {
  width: number;
  height: number;
  targetY: number;
  paths: string[];
}

type Point = [number, number];

const horizontalLink = linkHorizontal<{ source: Point; target: Point }, Point>();

export function convergingLinks(
  rowCount: number,
  rowHeight: number,
  width: number,
): DiagramGeometry {
  if (rowCount < 1) throw new Error("a diagram needs at least one row");
  if (rowHeight <= 0 || width <= 0) throw new Error("row height and width must be positive");

  const height = rowCount * rowHeight;
  const targetY = height / 2;
  const target: Point = [width, targetY];

  const paths = Array.from({ length: rowCount }, (_, rowIndex) => {
    const source: Point = [0, rowIndex * rowHeight + rowHeight / 2];
    return horizontalLink({ source, target }) ?? "";
  });

  return { width, height, targetY, paths };
}
