import { PARTS } from "@johnmorrisdotca/kazoku-ui";
import { startingLanguage } from "@johnmorrisdotca/kazoku-ui/language-picker";
import { applyTheme, themeOf } from "@johnmorrisdotca/kazoku-ui/theme-switch";
import { formatAddress } from "@johnmorrisdotca/kazoku-ui/view-controls";

console.log(typeof document, typeof applyTheme, typeof themeOf);
console.log(startingLanguage({ list: ["en", "ja"], preferred: ["ja-JP", "en"] }));
console.log(formatAddress("", { yaw: 0, tilt: 0, zoom: 2 }));
console.log(PARTS.length > 5);
// undefined function function
// ja
// ?zoom=2
// true
