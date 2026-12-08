// Where the markers of a labelled figure sit on its 3D model (dec-labelled-figure-3d), independent of the poster: on a
// point of each part that the model's first view shows, near the middle of the part as the view shows it, and apart
// from the other markers, so that no two cover each other. A label's `at` fixes its marker on a point of the model
// instead. Pure, without the 3D library: the viewer gives each part's points as the first view shows them (in
// pixels, with whether another part hides them).

/** A point on the screen, in pixels. */
export interface Spot {
  x: number;
  y: number;
}

/** A point of a part as the first view shows it, and whether no other part hides it there. */
export interface ViewPoint extends Spot {
  visible: boolean;
}

/**
 * One part to mark: its points and its middle on the screen, and whether it is a shell one sees through (a membrane),
 * which one knows by its rim; or the point its label fixes (`at`).
 */
export type PartPoints = { points: readonly ViewPoint[]; middle: Spot; shell?: boolean } | { fixed: Spot };

/**
 * For each part, the index of the point its marker sits on; undefined for a fixed one, and for a part the view hides
 * completely (its marker sits at its middle). The point is a visible one, the nearest to the part's middle that keeps
 * `apart` pixels from every other marker (the fixed ones, and those placed before), for a shell the farthest from its
 * middle, on its rim; when none keeps that distance, the visible one farthest from the other markers.
 */
export function placeMarkers(parts: readonly PartPoints[], apart: number): (number | undefined)[] {
  const placed: Spot[] = parts.flatMap((part) => ("fixed" in part ? [part.fixed] : []));
  const nearest = (point: Spot) =>
    placed.reduce((least, other) => Math.min(least, Math.hypot(point.x - other.x, point.y - other.y)), Infinity);
  return parts.map((part) => {
    if ("fixed" in part) return undefined;
    const visible = part.points.flatMap((point, index) => (point.visible ? [{ point, index }] : []));
    if (visible.length === 0) {
      placed.push(part.middle);
      return undefined;
    }
    const toMiddle = (point: Spot) => Math.hypot(point.x - part.middle.x, point.y - part.middle.y);
    const free = visible.filter(({ point }) => nearest(point) >= apart);
    const chosen =
      free.length > 0
        ? free.reduce((best, one) =>
            (
              part.shell === true
                ? toMiddle(one.point) > toMiddle(best.point)
                : toMiddle(one.point) < toMiddle(best.point)
            )
              ? one
              : best,
          )
        : visible.reduce((best, one) => (nearest(one.point) > nearest(best.point) ? one : best));
    placed.push(chosen.point);
    return chosen.index;
  });
}
