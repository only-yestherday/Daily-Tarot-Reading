/*
 * The full 78-card tarot deck: 22 Major Arcana + 56 Minor Arcana.
 * Each entry: [name, upright keywords, reversed keywords, upright meaning, reversed meaning]
 * Keywords are separated by "|".
 */

const MAJOR_ARCANA = [
  ["The Fool", "♅", "new beginnings|spontaneity|a leap of faith", "recklessness|hesitation|holding back",
    "A fresh path opens before you; trust the step into the unknown with an open heart.",
    "Either fear is keeping you frozen at the cliff's edge, or you are leaping without looking."],
  ["The Magician", "☿", "willpower|skill|manifestation", "manipulation|scattered energy|untapped talent",
    "Everything you need is already on your table. Focus your will and make it real.",
    "Your power is leaking away through distraction or deceit; gather yourself before you act."],
  ["The High Priestess", "☽", "intuition|hidden knowledge|the inner voice", "secrets|disconnection from intuition|surface noise",
    "Answers rise from stillness. Listen to what you know but cannot yet explain.",
    "Something is being concealed, perhaps by you from yourself, and the inner voice has been drowned out."],
  ["The Empress", "♀", "abundance|nurturing|creativity", "smothering|creative block|self-neglect",
    "Life is ripening around you; tend it with patience and pleasure.",
    "You may be pouring everything into others and leaving nothing for your own garden."],
  ["The Emperor", "♈", "structure|authority|stability", "rigidity|control|misused power",
    "Order and firm boundaries will build something that lasts.",
    "Structure has hardened into control. Loosen your grip, or resist someone else's."],
  ["The Hierophant", "♉", "tradition|guidance|shared belief", "rebellion|unconventional paths|questioning the rules",
    "Wisdom from teachers, ritual, or tradition will steady you.",
    "The old rules no longer fit; you are being asked to find your own creed."],
  ["The Lovers", "♊", "union|aligned values|a meaningful choice", "disharmony|misalignment|a choice avoided",
    "A bond or decision rooted in your deepest values is at hand.",
    "Heart and head pull in different directions; something in a union is out of balance."],
  ["The Chariot", "♋", "determination|victory|momentum", "lack of direction|opposing forces|stalled progress",
    "Harness opposing forces and drive forward. Victory comes through will.",
    "The reins have slipped; competing desires are pulling you off course."],
  ["Strength", "♌", "courage|gentle power|compassion", "self-doubt|raw emotion|inner weakness",
    "Quiet courage and kindness tame what force never could.",
    "Doubt is gnawing at your confidence. Be gentle with the wild thing inside you."],
  ["The Hermit", "♍", "introspection|solitude|inner guidance", "isolation|loneliness|withdrawal",
    "Step back from the noise and let your own lantern light the way.",
    "Solitude has turned into isolation; it may be time to come back toward others."],
  ["Wheel of Fortune", "♃", "cycles|fate|a turning point", "bad luck|resistance to change|broken cycles",
    "The wheel turns in your favor. Change is coming whether you chase it or not.",
    "Fortune feels set against you, but clinging to what was only makes the turn harder."],
  ["Justice", "♎", "fairness|truth|cause and effect", "injustice|dishonesty|avoided accountability",
    "What is true will be weighed fairly. Act with integrity and it returns to you.",
    "The scales are tipped; someone, maybe you, is avoiding an honest reckoning."],
  ["The Hanged Man", "♆", "surrender|a new perspective|sacred pause", "stalling|needless sacrifice|resistance",
    "Let go and hang still a while. The world looks different upside down.",
    "You are stuck in limbo, sacrificing without purpose or refusing to see anew."],
  ["Death", "♏", "endings|transformation|release", "resistance to change|stagnation|fear of endings",
    "Something must end so something truer can begin. Let it go.",
    "You are holding the door shut against a change that is already happening."],
  ["Temperance", "♐", "balance|patience|moderation", "imbalance|excess|impatience",
    "Blend opposites slowly; the middle path heals.",
    "Extremes are tipping the cup. Find your measure again."],
  ["The Devil", "♑", "bondage|temptation|the shadow self", "release|breaking free|reclaimed power",
    "Notice the chains you have mistaken for comfort.",
    "The grip of an old habit or bond is loosening. You are breaking free."],
  ["The Tower", "♂", "sudden upheaval|revelation|collapsing illusions", "averted disaster|fear of change|delayed upheaval",
    "What was built on false ground falls, and the lightning reveals the truth.",
    "You are bracing against a collapse that may be needed, or narrowly escaping one."],
  ["The Star", "♒", "hope|renewal|serenity", "despair|lost faith|disconnection",
    "After the storm, healing pours in. Trust in hope again.",
    "Your light feels dim; your faith in yourself needs rekindling."],
  ["The Moon", "♓", "illusion|dreams|the subconscious", "fears released|returning clarity|repressed emotion",
    "Not everything is as it seems. Let intuition guide you through the fog.",
    "The fog is lifting, and hidden fears are coming into the light."],
  ["The Sun", "☉", "joy|success|vitality", "dimmed joy|overconfidence|passing clouds",
    "Warmth, clarity, and happiness shine here. Let yourself be seen.",
    "The sun is still there behind the clouds; your joy is muted, not gone."],
  ["Judgement", "♇", "awakening|reckoning|a calling", "self-doubt|an ignored calling|harsh self-judgment",
    "A call is sounding. Rise, forgive the past, and answer it.",
    "You hear the call but doubt that you are worthy of it."],
  ["The World", "♄", "completion|wholeness|accomplishment", "incompletion|loose ends|a delayed finish",
    "A cycle closes in wholeness. Celebrate how far you have come.",
    "You are almost there, but something unfinished keeps the circle open."]
];

const MINOR_ARCANA = {
  wands: [
    ["inspiration|a creative spark|a new venture", "delays|lack of motivation|a spark that fizzles",
      "A bold new spark of inspiration is yours to grasp.", "The fire is there but won't catch; motivation or timing is off."],
    ["planning|future vision|decisions", "fear of the unknown|poor planning|playing it safe",
      "The world lies before you. Plan your next bold move.", "Fear of leaving familiar ground keeps your plans on paper."],
    ["expansion|foresight|progress", "obstacles|delays|frustration",
      "Your ships are coming in. Keep your eyes on the horizon.", "Delays are testing your patience; your plans need adjusting."],
    ["celebration|homecoming|harmony", "instability at home|lack of support|transition",
      "A joyful milestone or homecoming is worth celebrating.", "Harmony at home or within a group feels shaky."],
    ["conflict|competition|tension", "avoiding conflict|inner struggle|a truce",
      "Clashing egos stir things up. Use the friction to grow.", "You may be dodging a necessary fight, or finally finding a truce."],
    ["victory|recognition|public success", "ego|a fall from grace|lack of recognition",
      "Success and recognition ride in to meet you.", "Praise is scarce, or pride is getting ahead of the work."],
    ["standing your ground|defense|perseverance", "overwhelm|giving up|exhaustion",
      "Hold your position. You have the higher ground.", "You are worn out from defending yourself on every side."],
    ["swift movement|momentum|news", "delays|frustration|scattered energy",
      "Things move fast now; messages and progress arrive quickly.", "Momentum stalls and plans scatter on the wind."],
    ["resilience|persistence|a last stand", "paranoia|fatigue|defensiveness",
      "You are wounded but unbroken. One more push.", "Exhaustion has made you guarded against everyone."],
    ["burden|responsibility|overcommitment", "release of burdens|delegation|collapse",
      "You carry too much alone; the goal is near but heavy.", "It is time to set some of the load down before it breaks you."],
    ["enthusiasm|exploration|a free spirit", "impatience|lack of direction|hasty ideas",
      "A curious new passion or message beckons.", "Enthusiasm burns out before ideas can take shape."],
    ["adventure|energy|impulsive action", "recklessness|haste|frustration",
      "Charge ahead with passion and fearless energy.", "Rushing ahead without thought scatters your fire."],
    ["confidence|warmth|determination", "jealousy|insecurity|demanding behavior",
      "Radiant confidence draws people and opportunities to you.", "Insecurity is dimming your warmth or turning it into jealousy."],
    ["vision|leadership|boldness", "impulsiveness|tyranny|impossible expectations",
      "Lead with bold vision and others will follow.", "Big vision without patience turns domineering."]
  ],
  cups: [
    ["new love|emotional renewal|compassion", "blocked emotions|emptiness|repressed feelings",
      "Your heart overflows; new love or feeling is pouring in.", "The cup is tipped; feelings are held back or spilling out."],
    ["partnership|mutual attraction|connection", "imbalance in a relationship|parting|disharmony",
      "A meeting of hearts built on mutual respect and attraction.", "A bond is out of balance or pulling apart."],
    ["friendship|celebration|community", "gossip|isolation|overindulgence",
      "Joy shared with friends multiplies.", "Social ties feel strained, or the party has gone too far."],
    ["apathy|contemplation|missed offers", "renewed interest|acceptance|new awareness",
      "Boredom may blind you to the gift being offered.", "You lift your head and finally notice what is offered."],
    ["grief|regret|loss", "acceptance|moving on|forgiveness",
      "Mourning what spilled, you overlook what still stands.", "You are turning from loss toward what remains."],
    ["nostalgia|childhood|innocence", "living in the past|rose-tinted memories|moving forward",
      "Sweet memories and old kindnesses return.", "Living in the past keeps you from the present."],
    ["choices|fantasy|illusion", "clarity|focus|sobering reality",
      "Many dreams shimmer, but not all of them are real.", "The illusions fade and the true choice becomes clear."],
    ["walking away|seeking deeper meaning|disillusion", "fear of leaving|stagnation|aimless drifting",
      "You leave behind what no longer fills you.", "You know you should go, but something keeps you lingering."],
    ["wishes fulfilled|contentment|satisfaction", "smugness|unfulfilled wishes|materialism",
      "The wish card: what you hoped for is within reach.", "Satisfaction feels hollow or stays just out of reach."],
    ["harmony|family|emotional fulfillment", "broken harmony|family conflict|misaligned values",
      "Lasting happiness and loving bonds bloom.", "The picture of happiness is cracked at home."],
    ["creative opportunity|an intuitive message|curiosity", "emotional immaturity|creative block|insecurity",
      "A tender message or creative surprise floats your way.", "Feelings run childish, or the creative well is dry."],
    ["romance|charm|following the heart", "moodiness|unrealistic expectations|jealousy",
      "A romantic offer or heartfelt pursuit arrives.", "Charm turns moody, and promises float away."],
    ["compassion|emotional security|intuition", "codependence|emotional overwhelm|insecurity",
      "Lead with empathy and trust your emotional wisdom.", "You are drowning in other people's feelings and losing your own."],
    ["emotional balance|diplomacy|calm", "emotional manipulation|volatility|coldness",
      "Steady the waters with calm wisdom.", "Feelings are suppressed until they erupt, or used as weapons."]
  ],
  swords: [
    ["clarity|breakthrough|truth", "confusion|misinformation|clouded judgment",
      "A sharp new idea cuts through the confusion.", "Thoughts are tangled, and the truth is hard to see."],
    ["indecision|stalemate|avoidance", "information overload|confusion|the lesser of two evils",
      "A blindfolded standoff: you are avoiding a choice.", "The pressure to decide is becoming unbearable."],
    ["heartbreak|sorrow|painful truth", "recovery|forgiveness|releasing pain",
      "A painful truth pierces the heart.", "The wound is beginning to heal."],
    ["rest|recovery|contemplation", "restlessness|burnout|exhaustion",
      "Rest is not retreat. Recover your strength.", "You refuse to rest, and burnout looms."],
    ["conflict|hollow victory|tension", "reconciliation|making amends|old resentment",
      "Winning at any cost may cost too much.", "It is time to make peace and let old fights go."],
    ["transition|moving on|leaving behind", "resistance to change|unfinished business|being stuck",
      "You are moving toward calmer waters.", "Old baggage keeps you from crossing over."],
    ["deception|strategy|stealth", "confession|conscience|coming clean",
      "Someone is acting by stealth. Watch your back, or your own motives.", "Secrets come out; conscience demands honesty."],
    ["feeling trapped|self-limiting beliefs|restriction", "release|a new perspective|self-acceptance",
      "The bindings are looser than they look.", "You realize you can walk free."],
    ["anxiety|worry|sleepless nights", "hope|reaching out|releasing worry",
      "Fear swells in the dark, and most of it lives in the mind.", "Despair begins to lift as you reach out."],
    ["a painful ending|rock bottom|betrayal", "recovery|regeneration|surviving the worst",
      "The worst has happened; from here, the only way is up.", "You are pulling yourself back up from the bottom."],
    ["curiosity|new ideas|vigilance", "gossip|all talk|hasty words",
      "A sharp mind, hungry for truth.", "Words outrun wisdom. Be careful what you spread."],
    ["ambition|fast action|drive", "recklessness|aggression|burnout",
      "Charge forward with focused determination.", "Rushing in swinging causes needless damage."],
    ["independence|clear boundaries|honest words", "coldness|bitterness|cruelty",
      "Speak the truth with clarity and firm boundaries.", "Old pain has made your words sharp and cold."],
    ["intellectual power|authority|truth", "manipulation|cruelty|abuse of power",
      "Clear reason and fair judgment lead the way.", "Intellect is being used to control or wound."]
  ],
  pentacles: [
    ["new opportunity|prosperity|manifestation", "lost opportunity|poor planning|scarcity",
      "A seed of prosperity is placed in your hand.", "An opportunity is slipping through your fingers."],
    ["balance|adaptability|juggling priorities", "overwhelm|disorganization|overcommitment",
      "You juggle many things with grace.", "Too many balls are in the air; something will drop."],
    ["teamwork|craftsmanship|collaboration", "disharmony|poor teamwork|lack of effort",
      "Skilled hands working together build something fine.", "The team is out of step, and the work suffers."],
    ["security|saving|control", "greed|letting go|financial insecurity",
      "Holding tight protects what you have, but it can choke growth.", "Loosen your grip; scarcity thinking is costing you."],
    ["hardship|loss|feeling left out", "recovery|help arriving|the end of a hard season",
      "Hard times, but a lit window is closer than you think.", "The cold season is ending, and help is found."],
    ["generosity|giving and receiving|charity", "debt|strings attached|one-sided giving",
      "Give and receive in fair measure.", "Generosity comes with strings, or flows only one way."],
    ["patience|long-term investment|assessment", "impatience|poor returns|wasted effort",
      "Pause and see how your garden grows.", "The harvest disappoints; reconsider where your effort goes."],
    ["diligence|mastery|skill-building", "perfectionism|lack of focus|uninspired work",
      "Dedicated practice is turning into mastery.", "The work feels empty, or obsessively nitpicked."],
    ["independence|luxury|self-sufficiency", "overwork|superficiality|financial setbacks",
      "Enjoy the fruits of your own labor.", "Comfort is shaky, or bought at too high a cost."],
    ["legacy|wealth|family", "family disputes|financial failure|a lost legacy",
      "Lasting wealth, and roots that outlive you.", "Inheritance or family stability is in dispute."],
    ["ambition|study|a new skill", "procrastination|lack of progress|short-term focus",
      "A practical new path of learning opens.", "Dreams stay dreams without steady effort."],
    ["hard work|routine|reliability", "boredom|stagnation|laziness",
      "Slow and steady wins this race.", "Routine has become a rut."],
    ["nurturing|practicality|abundance", "work-home imbalance|neglected self-care|smothering",
      "Warm, grounded care creates abundance.", "Caring for everything leaves no care for yourself."],
    ["wealth|security|discipline", "greed|stubbornness|materialism",
      "Steady leadership brings security and prosperity.", "Your grip on wealth or status is growing obsessive."]
  ]
};

const RANK_NAMES = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Page", "Knight", "Queen", "King"];

const SUIT_NAMES = { wands: "Wands", cups: "Cups", swords: "Swords", pentacles: "Pentacles" };

const DECK = (() => {
  const split = s => s.split("|");
  const deck = MAJOR_ARCANA.map(([name, glyph, up, rev, upText, revText], i) => ({
    id: "major-" + i, arcana: "major", number: i, name, glyph,
    up: split(up), rev: split(rev), upText, revText
  }));
  for (const suit of Object.keys(MINOR_ARCANA)) {
    MINOR_ARCANA[suit].forEach(([up, rev, upText, revText], i) => {
      deck.push({
        id: suit + "-" + (i + 1), arcana: "minor", suit, rank: i + 1, rankName: RANK_NAMES[i],
        name: RANK_NAMES[i] + " of " + SUIT_NAMES[suit],
        up: split(up), rev: split(rev), upText, revText
      });
    });
  }
  return deck;
})();

/*
 * Cross-check each card against the two outside sources in sources.js:
 *  - keywords: the app's own keywords come first (the reading's narrative leans on them),
 *    then any new keywords from Biddy Tarot are added, without duplicates.
 *  - classic: A. E. Waite's 1910 divinatory meaning, shown beside the modern reading.
 */
for (const c of DECK) {
  const src = typeof SOURCES !== "undefined" && SOURCES[c.id];
  if (!src) continue;
  const norm = s => s.toLowerCase().replace(/^(a|an|the)\s+/, "").replace(/[^a-z ]/g, "").trim();
  const merge = (own, extra) => {
    const out = own.slice(), seen = new Set(own.map(norm));
    for (const k of extra.split(",").map(s => s.trim().toLowerCase()).filter(Boolean)) {
      if (!seen.has(norm(k)) && out.length < 8) { seen.add(norm(k)); out.push(k); }
    }
    return out;
  };
  c.up = merge(c.up, src.k[0]);
  c.rev = merge(c.rev, src.k[1]);
  c.classicUp = src.w[0];
  c.classicRev = src.w[1];
}
