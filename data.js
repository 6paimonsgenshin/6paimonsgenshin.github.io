// THIS IS THE ONLY FILE YOU NEED TO EDIT. Keep the quotes and commas.
window.DATA = {
  games: {
    gi:  { name: "Genshin Impact",    color: "#6fe0c1" },
    hsr: { name: "Honkai: Star Rail", color: "#b79cff" },
    zzz: { name: "Zenless Zone Zero", color: "#ffa04d" },
    ww:  { name: "Wuthering Waves",   color: "#7cc4ff" }
  },
  // date format: YYYY-MM-DD. expected: true means not yet confirmed.
  events: [
    { date: "2026-12-16", game: "gi",  title: "Version 7.3 begins" },
    { date: "2026-12-22", game: "ww",  title: "Version 4.0 begins" },
    { date: "2026-12-23", game: "hsr", title: "Version 4.8 begins" },
    { date: "2027-01-05", game: "gi",  title: "7.3 phase 2 banners" },
    { date: "2027-01-13", game: "zzz", title: "Version 3.5", expected: true },
    { date: "2027-01-14", game: "ww",  title: "4.0 phase 2 (Lucielle)", expected: true },
    { date: "2027-01-27", game: "gi",  title: "Version 7.4", expected: true },
    { date: "2027-02-01", game: "hsr", title: "Version 5.0", expected: true },
    { date: "2027-02-02", game: "ww",  title: "Version 4.1", expected: true }
  ],
  // One entry per friend. Replace the samples.
  // uid: in-game UIDs (leave "" if they don't play).
  // builds: image = screenshot in the images folder; link = optional build page.
  members: [
    { name: "MiawMiawIGuess",
      uid: { gi: "", hsr: "", zzz: "" },
      builds: [
        { game: "gi", character: "Raiden Shogun", note: "Burst National", image: "images/suman-raiden.png", link: "" },
        { game: "gi", character: "Nefer", note: "Hypercarry", image: "images/suman-nefer.png", link: "" }
      ] },
    { name: "ShadowIvy", 
      uid: { gi: "", hsr: "", zzz: "" }, 
      builds: [
        { game: "gi", character: "Ineffa", note: "Lunar Off-Field", image: "images/sid-ineffa.png", link: "" },
        { game: "gi", character: "Columbina", note: "Lunar Off-Field", image: "images/sid-columbina.png", link: "" }
    ] }
  ],
  links: [
    { title: "Akasha", url: "https://akasha.cv/", note: "Genshin build rankings" },
    { title: "Enka.Network", url: "https://enka.network/", note: "Showcase cards for Genshin, HSR and ZZZ" },
    { title: "Lunaris", url: "https://lunaris.moe/", note: "Genshin leaks" },
    { title: "Stygian.moe", url: "https://www.stygian.moe/", note: "Stygian clears" },
    { title: "Teyvatica", url: "https://teyvatica.com/", note: "Genshin lore wiki" }
    // Add videos like: ,{ title: "...", url: "https://youtu.be/...", note: "..." }
  ]
};
