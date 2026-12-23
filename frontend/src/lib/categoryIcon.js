// Picks an icon from words in the category name. The first match wins.
const ICONS = [
  [/tithe|giving|harvest/i, "wheat"],
  [/offering|gift|donation|love|pledge/i, "heart"],
  [/electric|utilit|power|water|internet|bill/i, "bolt"],
  [/rent|building|house|repair|maintenance|construction/i, "home"],
  [/mission|outreach|ministr|youth|salary|allowance|honorarium/i, "incharges"],
];

export const categoryIcon = (name) =>
  ICONS.find(([words]) => words.test(name || ""))?.[1] || "categories";
