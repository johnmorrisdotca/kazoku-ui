// A body's name written on its globe, turning with it. The family shares this one version for wakusei-planets' bodies and chikyu-earth's Earth. The page passes in its own three.js;
// the layout maths is pure. The font, Microma JP (SIL OFL 1.1), is fetched only by `loadBodyLabelFont`.
export { BODY_LABEL_FACE_WIDTH, BODY_LABEL_HEIGHTS, BODY_LABEL_MAX_LATITUDE, bodyLabelFacing, bodyLabelLayout, type BodyLabelLayout, type BodyLabelLayoutInput, type BodyLabelRepeat, type BodyLabelSize, type BodyLabelSpan } from "./layout.ts";
export { BODY_LABEL_FONT, createBodyLabel, type BodyLabel, type BodyLabelCamera, type BodyLabelLook, type BodyLabelObject, type BodyLabelOptions, type BodyLabelThree } from "./label.ts";
export { BODY_LABEL_FONT_BYTES, loadBodyLabelFont } from "./font.ts";
