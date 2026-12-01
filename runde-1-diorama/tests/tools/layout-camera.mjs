import { DESK_FRAME_OFFSET_Y, DESK_UNITS_SCALE, INTERIOR_Y } from '../../src/config/layout.ts';

// Translate existing editorial shots from the old presentation frame.
export const deskShot = (position, target, fov) => {
  const convert = ([x, y, z]) => [x * DESK_UNITS_SCALE, y * DESK_UNITS_SCALE + DESK_FRAME_OFFSET_Y, z * DESK_UNITS_SCALE];
  return { position: convert(position), target: convert(target), fov };
};
export const roomShot = (position, target, fov) => {
  const convert = ([x, y, z]) => [x, INTERIOR_Y + (y + 100), z];
  return { position: convert(position), target: convert(target), fov };
};
