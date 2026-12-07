// Fixed sizes and the shared palette.
export const WIDTH = 1280;
export const HEIGHT = 720;
/** The painted scene fills the top; the inventory strip sits below it. */
export const SCENE_HEIGHT = 624;
export const STRIP_TOP = SCENE_HEIGHT;
export const WALK_SPEED = 430; // pixels a second: brisk, so walking never keeps the player waiting
export const TEXT_SPEED = 70; // characters a second as a line types in
export const PALETTE = {
  ink: '#1c1722',
  parchment: '#f3e6c8',
  parchmentDark: '#d8c49c',
  ember: '#ffb45a',
  lamp: '#ffd98a',
  dusk: '#2b2347',
  odileCoat: '#c8553d',
  odileHood: '#2f3a5c',
  marrowFur: '#8b8a8f',
  sweater: '#3e6a6a',
};
export const FONT = 'Georgia, "Times New Roman", serif';
