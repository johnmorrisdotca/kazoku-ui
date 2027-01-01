import { FAMILY, FAMILY_GROUPS, FAMILY_SLOGAN, FAMILY_SLOGAN_JA } from "@johnmorrisdotca/kazoku-ui/family-template";

export const id = "kazoku-ui";
FAMILY.push({ id, name: "Kazoku UI", kana: "家族" });
FAMILY_SLOGAN[id] = "Shared controls for the family’s pages.";
FAMILY_SLOGAN_JA[id] = "ファミリーのページで使える共通の操作部品です。";

export function includeDemo() {
  FAMILY_GROUPS.find((group) => group.id === "developer").members.unshift(id);
}
