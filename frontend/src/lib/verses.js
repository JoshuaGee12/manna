// World English Bible, which is in the public domain. Some are the main part of
// a longer verse.
const VERSES = [
  { text: "God loves a cheerful giver.", source: "2 Corinthians 9:7" },
  {
    text: "My God will supply every need of yours according to his riches in glory in Christ Jesus.",
    source: "Philippians 4:19",
  },
  {
    text: "He who is faithful in a very little is faithful also in much.",
    source: "Luke 16:10",
  },
  {
    text: "Where your treasure is, there your heart will be also.",
    source: "Matthew 6:21",
  },
  {
    text: "It is more blessed to give than to receive.",
    source: "Acts 20:35",
  },
  {
    text: "It is required of stewards, that they be found faithful.",
    source: "1 Corinthians 4:2",
  },
  {
    text: "Let us not be weary in doing good, for we will reap in due season, if we don’t give up.",
    source: "Galatians 6:9",
  },
];

const DAY = 24 * 60 * 60 * 1000;

// The next one each day, by the date on this device.
export const verseOfTheDay = (date) => {
  const days =
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY;
  return VERSES[days % VERSES.length];
};
