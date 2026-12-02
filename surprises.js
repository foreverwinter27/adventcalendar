const CALENDAR_CONFIG = {
  previewModeDefault: false,
  year: 2026,
  timeZone: "America/Vancouver"
};

const SURPRISES = {
  1: {
    type: "snowglobe",
    theme: "pink",
    title: "day 1: samini snow globe",
    subtitle: "drag or click across the glass to swirl the snow",
    caption: "i made you an online advent calendar :) i hope you enjoy opening one of these every day. (don't do it without me) (i know you won't) it's us in the snow globe btw. in case you didn't notice. i love you! merry christmas!!!"
  },
  2: {
    type: "deskpet",
    theme: "purple",
    title: "day 2: mystery desk pet",
    subtitle: "",
    defaultName: "desk shark",
    caption: "you unlocked a shark friend!"
  },
  3: {
    type: "wordle",
    theme: "green",
    title: "day 3: custom wordle",
    subtitle: "",
    word: "BRICK",
    hint: ""
  },
  4: {
    type: "bouquet",
    theme: "pink",
    title: "day 4: build a bouquet",
    subtitle: "",
    defaultTag: "i love you ♥",
    downloadName: "bouquet.png"
  },
  5: {
    type: "connections",
    theme: "purple",
    title: "day 5: connections",
    subtitle: "",
    groups: [
      { category: "sabrina songs", color: "#f8df6d", words: ["feather", "opposite", "taste", "skin"] },
      { category: "our drop spots", color: "#a1c45b", words: ["cashmere", "squibbly", "lantern", "lavish"] },
      { category: "things mentioned in phineas and ferb theme song", color: "#b2c4f0", words: ["rocket", "frankenstein", "eiffel tower", "mummy"] },
      { category: "the one with the...(friends episodes)", color: "#ba81c6", words: ["thumb", "candy hearts", "baby on the bus", "chicken pox"] }
    ]
  },
  6: {
    type: "polaroid",
    theme: "green",
    title: "day 6: 2 cutie patooties in a polaroid",
    subtitle: "",
    imageUrl: "assets/media/polaroid-sample.png",
    caption: "hi baby :)"
  },
  7: {
    type: "catcher",
    theme: "pink",
    title: "day 7: snack catcher",
    subtitle: "",
    targetScore: 15,
    winMessage: "good job!"
  },
  8: {
    type: "scratch",
    theme: "purple",
    title: "day 8: scratch-off card",
    subtitle: "",
    couponImage: "assets/media/scratch-coupon.jpg",
    downloadName: "coupon.jpg",
    secretText: "i will kiss and hug you forever <3"
  },
  9: {
    type: "sudoku",
    theme: "green",
    title: "day 9: 6x6 emoji sudoku",
    subtitle: "",
    symbols: ["🦈", "🐻", "🍕", "🍦", "🧁", "🍓"],
    puzzle: [
      "🦈", 0,    "🍕", 0,    "🧁", 0,
      0,    "🧁", 0,    "🦈", 0,    "🍕",
      "🐻", 0,    "🍦", 0,    "🍓", 0,
      0,    "🍓", 0,    "🐻", 0,    "🍦",
      "🍕", 0,    "🧁", 0,    "🦈", 0,
      0,    "🦈", 0,    "🍕", 0,    "🧁"
    ],
    solution: [
      "🦈", "🐻", "🍕", "🍦", "🧁", "🍓",
      "🍦", "🧁", "🍓", "🦈", "🐻", "🍕",
      "🐻", "🍕", "🍦", "🧁", "🍓", "🦈",
      "🧁", "🍓", "🦈", "🐻", "🍕", "🍦",
      "🍕", "🍦", "🧁", "🍓", "🦈", "🐻",
      "🍓", "🦈", "🐻", "🍕", "🍦", "🧁"
    ],
    winMessage: "good job!"
  },
  10: {
    type: "playlist",
    theme: "pink",
    title: "day 10: christmas playlist",
    subtitle: "",
    note: "hi baby i made you a christmas playlist. i hope you enjoy. i love you",
    embedUrl: "https://open.spotify.com/embed/playlist/3ZAC5s9hfLFTtsVvvwl0ZC?utm_source=generator"
  },
   11: {
    type: "crossword",
    theme: "purple",
    title: "day 11: mini crossword",
    subtitle: "",
    customGrid: [
      "P", "#", "#", "P", "#", "#",
      "H", "#", "#", "I", "#", "N",
      "O", "#", "G", "E", "N", "E",
      "E", "#", "U", "#", "#", "G",
      "B", "U", "S", "#", "#", "A",
      "E", "#", "#", "B", "E", "N"
    ],
    numbers: { 0: "1", 3: "2", 11: "3", 14: "4", 24: "5", 33: "6" },
    cluesAcross: {
      14: "4 across: the belcher kid with the keyboard and a song for everything (4)",
      24: "5 across: the battle ___ everyone jumps out of (3)",
      33: "6 across: first name of the actor who plays a.j. in armageddon (3)"
    },
    cluesDown: {
      0: "1 down: she sings about a smelly cat (6)",
      3: "2 down: dessert, pumpkin or apple (3)",
      11: "3 down: he might carry a barbed wire bat (5)",
      14: "4 down: a little mouse who loves cheese and cinderella (3)"
    },
    winMessage: "you cracked it :)"
  },

  12: {
    type: "whosaidit",
    theme: "green",
    title: "day 12: who said it?",
    subtitle: "",
    messages: [
      { text: "let's have sex and burger", sender: "sam" },
      { text: "socks that im wearing have bananas on them", sender: "mini" },
      { text: "watching phineas and ferb christmas special", sender: "sam" },
      { text: "ariana and i are best friends (real)", sender: "sam" },
      { text: "hay men (and they're fortnite skins)", sender: "mini" },
      { text: "i went into a reload for ranked surviving and my teammate had 2014 in their name so i got scared and left", sender: "sam" },
      { text: "let's fuck sexually", sender: "mini" }
    ],
    winMessage: "good job!"
  },
  13: {
    type: "jigsaw",
    theme: "pink",
    title: "day 13: puzzle",
    subtitle: "",
    imageUrl: "assets/media/jigsaw-sample.png",
    winMessage: "heyyyyyyyyyy"
  },
  14: {
    type: "snowangel",
    theme: "purple",
    title: "day 14: virtual snow angel canvas",
    subtitle: "draw something cute :)",
    downloadName: "snowangel.png"
  },
  15: {
    type: "cryptic",
    theme: "green",
    title: "day 15: minute cryptic",
    subtitle: "",
    clue: "Mess with I and a viral lash, find a fancy wolf's home! (6, 4)",
    breakdown: "",
    answer: "LAVISH LAIR",
    winMessage: "good job baby!!!"
  },
  16: {
    type: "spinner",
    theme: "pink",
    title: "day 16: date spinner",
    subtitle: "spin for our movie/show, food, and activity. you can also add your own",
    movies: ["friends", "tangled", "ratatouille", "911", "armageddon"],
    foods: ["sandwich", "pizza", "bowl.....", "burrito", "lasagna (soup)"],
    activities: ["baking together", "fortnite duos", "legos", "quizzes", "cards"]
  },
  17: {
    type: "simon",
    theme: "purple",
    title: "day 17: pattern memory",
    subtitle: "watch the sequence and repeat 5 rounds",
    pads: [
      { label: "pizza",  img: "assets/sprites/pix_pizza.png" },
      { label: "burger", img: "assets/sprites/pix_burger.png" },
      { label: "donut",  img: "assets/sprites/pix_donut.png" },
      { label: "cake",   img: "assets/sprites/pix_cake.png" }
    ],
    roundsToWin: 5,
    winMessage: "good job!"
  },
  18: {
    type: "coloring",
    theme: "green",
    title: "day 18: coloring book",
    subtitle: "",
    downloadName: "coloringbook.png"
  },
  19: {
    type: "hangman",
    theme: "pink",
    title: "day 19: snowman (get it?)",
    subtitle: "hangman and he's snow LOLL",
    word: "FORTNITE",
    hint: "",
    winMessage: "good job. let's play btw"
  },
  20: {
    type: "lights",
    theme: "purple",
    title: "day 20: untangle the lights",
    subtitle: "drag the bulbs around until no wires cross",
    winMessage: "all untangled! good job :)"
  },
  21: {
    type: "anagrams",
    theme: "green",
    title: "day 21: anagrams",
    subtitle: "",
    seconds: 80
  },
  22: {
    type: "wordhunt",
    theme: "pink",
    title: "day 22: word hunt",
    subtitle: "",
    seconds: 80
  },
  23: {
    type: "sugarcookie",
    theme: "pink",
    title: "day 23: sugar cookie bakery",
    subtitle: "",
    downloadName: "sugarcookie.png"
  },
  24: {
    type: "pixelart",
    theme: "green",
    title: "day 24: pixel art",
    subtitle: "",
    downloadName: "pixelart.png"
  }
};
