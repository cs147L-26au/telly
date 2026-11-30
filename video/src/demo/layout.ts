export const SCREEN_HEIGHT = 930;
export const BEZEL = 14;
export const PHONE_CENTER = {x: 560, y: 540};
export const COLUMN = {x: 1010, width: 820};

export const screenSize = (aspect: number) => ({width: SCREEN_HEIGHT * aspect, height: SCREEN_HEIGHT});
