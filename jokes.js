/* Copyright (c) 2026 Drew Gislason */
/* Sven & Ole jokes for the win ending. Loaded as a script so file:// works (no fetch). */
(function () {
  "use strict";

  const JOKES = [
  "Ole is dying when he smells Lena's cookies baking. He crawls to the kitchen and reaches for one, and Lena smacks his hand with a spatula. \"Those are for after the funeral!\"",
  "Lena puts an obituary in the paper. At a dollar a word, she writes \"Ole died.\" The clerk says there's a five-word minimum, so she writes \"Ole died. Boat for sale.\"",
  "Ole and Sven catch a pile of fish in one spot, and Ole tells Sven to mark it. Sven paints an X on the bottom of the boat. Ole says, \"Dumb, Sven. What if we don't get the same boat next time?\"",
  "Ole wins the lottery, and the reporter asks what he'll do with the money. Ole says, \"Oh, I'll keep farming till it's all gone.\"",
  "Lena asks Ole to check if her turn signal works. Ole gets out, looks, and says, \"Yah, it works... no, it doesn't... yah, it works... no, it doesn't.\"",
  "Sven asks Ole why he's wearing only one boot. Ole says, \"The forecast said there's a fifty percent chance of snow.\"",
  "Ole calls the airline and asks how long the flight from Seattle to Oslo is. The agent says, \"Just a minute.\" Ole says, \"Thank you,\" and hangs up.",
  "Lena tells Ole the doctor said she has the body of a 25-year-old. Ole says, \"What did he say about your 60-year-old feet?\" Lena says, \"He didn't mention you at all.\"",
  "Ole tells the pastor he wants a Lutheran funeral for his dog. The pastor says, \"We don't do that, but try the Baptists down the road.\" Ole says, \"Thanks, I was going to give a thousand dollars for it.\" The pastor says, \"Well, why didn't you say the dog was Lutheran?\"",
  "Ole and Sven are hunting when Sven collapses. Ole calls 911 and says, \"I think my friend is dead!\" The operator says, \"First, make sure he's dead.\" There's a gunshot, and Ole says, \"Okay, now what?\"",
  "Ole and Sven were fishing when Sven fished out a lamp. He rubbed it and out popped a djini. \"What do you wish for?\" asked the djini. \"I wish the sea was beer!\" And it was. Ole said, \"That was stupid.\" Sven said, \"Why? Now we can drink all the beer we want!\" Ole replied, \"Yah, then where will we piss?\"",
  "Ole gets a job painting the stripe down the highway. The first day he paints three miles, the second day one mile, the third day 100 feet. The boss asks why, and Ole says, \"It keeps getting farther back to the paint can.\"",
  "Lena asks Ole, \"Do you think I'll ever be famous for my lefse?\" Ole says, \"Well, it'll be famous for something.\"",
  "Sven buys a chainsaw guaranteed to cut ten cords a day, but he only gets one. He takes it back, the clerk pulls the cord, it roars to life, and Sven jumps back yelling, \"What's that noise?\"",
  "Ole is on his deathbed and asks, \"Lena, are you there?\" \"Yah, Ole.\" \"Sven?\" \"Yah.\" \"The kids?\" \"We're all here.\" Ole says, \"Then who's minding the store?\"",
  "Ole tells Sven he finally got a hearing aid and can hear a pin drop across the room. Sven asks, \"What kind is it?\" Ole looks at his watch and says, \"Quarter past two.\"",
  "Ole and Lena are celebrating 50 years, and Lena says, \"Remember when you proposed and I couldn't talk for an hour?\" Ole says, \"Yah, best hour of my life.\"",
  "Sven tells Ole, \"My dog has no nose.\" Ole asks, \"How does he smell?\" Sven says, \"Terrible. Lena won't let him in the house.\"",
  "Ole sees a sign that says \"Clean Restrooms,\" so he spends three hours scrubbing. On his way out he says to Sven, \"That's the last time I stop at this gas station.\"",
  "Ole goes ice fishing and drills a hole, and a voice booms, \"There are no fish under the ice!\" Ole drills another, and the voice booms again. Ole looks up and says, \"Is that you, Lord?\" The voice says, \"No, I'm the rink manager.\""
];

  /* Same mix as the deal seed in mahjong.js, but this PRNG is independent
     of the deal and is created only on the first win of the page session. */
  function timeSeed() {
    let s = Date.now() >>> 0;
    if (typeof performance !== "undefined" && typeof performance.now === "function") {
      s ^= Math.floor(performance.now() * 1000) >>> 0;
      s = Math.imul(s ^ (s >>> 16), 0x45d9f3b) >>> 0;
    }
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      s ^= buf[0];
    }
    return s >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rnd) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  const allIdx = function () {
    const a = [];
    for (let i = 0; i < JOKES.length; i++) a.push(i);
    return a;
  };

  let seed = 0;
  let rnd = null;
  let order = null;
  let pos = 0;
  let last = -1;

  function boot() {
    if (rnd) return;
    seed = timeSeed();
    rnd = mulberry32(seed);
    order = shuffle(allIdx(), rnd);
    pos = 0;
  }

  function reshuffle() {
    const prev = last;
    order = shuffle(allIdx(), rnd);
    if (order.length > 1 && order[0] === prev) {
      const j = 1 + Math.floor(rnd() * (order.length - 1));
      const t = order[0]; order[0] = order[j]; order[j] = t;
    }
    pos = 0;
  }

  function next() {
    boot();
    if (pos >= order.length) reshuffle();
    last = order[pos++];
    return JOKES[last];
  }

  window.__vmjJokes = {
    all: JOKES,
    next: next,
    /* Test helpers. show() paints a specific joke without advancing the session order. */
    show: function (i) {
      if (i < 0 || i >= JOKES.length) return null;
      const el = document.getElementById("win-joke-text");
      if (el) el.textContent = JOKES[i];
      return JOKES[i];
    },
    state: function () {
      return { seed: seed, order: order ? order.slice() : null, pos: pos, last: last };
    }
  };
})();
