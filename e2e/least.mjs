// The least height of a control: 44 px for a finger, 36 px for a mouse, and 30 px for a mouse on a choice inside its tray (.seg). Half a pixel is for rounding.
export const least = (page, tray = false) => page.evaluate((inTray) => (matchMedia("(pointer: coarse)").matches ? 43.5 : inTray ? 29.5 : 35.5), tray);
