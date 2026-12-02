// TURNCOAT word pairs: every word hides its twin, spelled backwards.
// Each entry is one round's two answers. Clues are short plain-English definitions
// written for this game; no word list was downloaded or copied from anywhere.
export const WORD_PAIRS = [
  { word: 'LIVE', twin: 'EVIL', wordClue: 'To be alive; to have life.', twinClue: 'Wicked; morally very bad.' },
  { word: 'STAR', twin: 'RATS', wordClue: 'A bright point of light in the night sky.', twinClue: 'Long-tailed rodents.' },
  { word: 'LOOP', twin: 'POOL', wordClue: 'A closed curve that crosses itself.', twinClue: 'A small body of still water.' },
  { word: 'DRAW', twin: 'WARD', wordClue: 'To make a picture with a pencil.', twinClue: 'A room in a hospital.' },
  { word: 'ERGO', twin: 'OGRE', wordClue: 'Therefore; as a result.', twinClue: 'A frightening giant in fairy tales.' },
  { word: 'STAB', twin: 'BATS', wordClue: 'To pierce with a sharp point.', twinClue: 'Flying mammals of the night.' },
  { word: 'STOP', twin: 'POTS', wordClue: 'To come to a halt; to cease moving.', twinClue: 'Deep containers for cooking.' },
  { word: 'STEP', twin: 'PETS', wordClue: 'One pace forward with a foot.', twinClue: 'Animals kept at home for company.' },
  { word: 'SPAN', twin: 'NAPS', wordClue: 'To stretch right across something.', twinClue: 'Short sleeps during the day.' },
  { word: 'SNAP', twin: 'PANS', wordClue: 'To break with a sudden sharp crack.', twinClue: 'Shallow vessels for frying.' },
  { word: 'PART', twin: 'TRAP', wordClue: 'A piece or section of a whole.', twinClue: 'A snare made to catch something.' },
  { word: 'DEER', twin: 'REED', wordClue: 'A horned animal of the forest.', twinClue: 'A tall grass that grows by water.' },
  { word: 'DIAL', twin: 'LAID', wordClue: 'To call a phone number.', twinClue: 'Placed down; put in position.' },
  { word: 'EDIT', twin: 'TIDE', wordClue: 'To revise and correct a text.', twinClue: 'The rise and fall of the sea.' },
  { word: 'EMIT', twin: 'TIME', wordClue: 'To send out light, sound or smell.', twinClue: 'What a clock measures.' },
  { word: 'FLOW', twin: 'WOLF', wordClue: 'To run along like a river.', twinClue: 'A wild dog that howls at the moon.' },
  { word: 'GNAT', twin: 'TANG', wordClue: 'A tiny fly that bites.', twinClue: 'A sharp taste or smell.' },
  { word: 'KNIT', twin: 'TINK', wordClue: 'To make cloth from yarn with needles.', twinClue: 'To make a light ringing sound.' },
  { word: 'MOOD', twin: 'DOOM', wordClue: 'How you feel at a given time.', twinClue: 'A grim and dreadful fate.' },
  { word: 'GOLF', twin: 'FLOG', wordClue: 'A game played with clubs and a small ball.', twinClue: 'To beat hard with a whip.' },
  { word: 'SPOT', twin: 'TOPS', wordClue: 'A small round mark.', twinClue: 'Spinning toys; also the highest points.' },
  { word: 'STEW', twin: 'WETS', wordClue: 'A dish cooked slowly in liquid.', twinClue: 'Makes something wet.' },
  { word: 'MEET', twin: 'TEEM', wordClue: 'To come together with someone.', twinClue: 'To be full of; to swarm.' },
  { word: 'LOOT', twin: 'TOOL', wordClue: 'Goods stolen in a raid.', twinClue: 'An instrument used to do work.' },
  { word: 'KEEL', twin: 'LEEK', wordClue: 'The bottom beam of a ship.', twinClue: 'A long green onion.' },
  { word: 'RAIL', twin: 'LIAR', wordClue: 'A bar that trains run on.', twinClue: 'A person who tells lies.' },
  { word: 'IRON', twin: 'NORI', wordClue: 'A hard grey metal.', twinClue: 'Seaweed pressed into sheets for sushi.' },
  { word: 'YARD', twin: 'DRAY', wordClue: 'A garden area beside a house.', twinClue: 'A low cart pulled by horses.' },
  { word: 'GARB', twin: 'BRAG', wordClue: 'Clothing, especially of a kind.', twinClue: 'To boast about yourself.' },
  { word: 'SNIP', twin: 'PINS', wordClue: 'To cut quickly with scissors.', twinClue: 'Small sharp pegs; bowling targets.' },
  { word: 'PLUG', twin: 'GULP', wordClue: 'A stopper that blocks a hole.', twinClue: 'To swallow quickly and loudly.' },
  { word: 'SNUG', twin: 'GUNS', wordClue: 'Cosy, warm and comfortable.', twinClue: 'Weapons that fire bullets.' },
  { word: 'BARD', twin: 'DRAB', wordClue: 'A poet of olden times.', twinClue: 'Dull and grey-brown; dreary.' },
  { word: 'LEER', twin: 'REEL', wordClue: 'To look at someone in a sly way.', twinClue: 'A spool; also to stagger sideways.' },
  { word: 'KEEP', twin: 'PEEK', wordClue: 'To hold on to; not to give away.', twinClue: 'To glance quickly and secretly.' },
  { word: 'MOOR', twin: 'ROOM', wordClue: 'Open wild land covered in heather.', twinClue: 'Space inside a building.' },
  { word: 'BONK', twin: 'KNOB', wordClue: 'To hit with a dull knock.', twinClue: 'A round handle on a door.' },
  { word: 'BURG', twin: 'GRUB', wordClue: 'A small town.', twinClue: 'Food; also a fat insect larva.' },
];

/** True when `b` is `a` spelled backwards and the two words differ. */
export function isReversePair(a, b) {
  return a.length === b.length && a !== b && a.split('').reverse().join('') === b;
}

/** The pair list, checked: 38 entries, every twin a true reverse, every clue non-empty. */
export function checkWordPairs() {
  const bad = [];
  if (WORD_PAIRS.length !== 38) bad.push(`count ${WORD_PAIRS.length} !== 38`);
  for (const p of WORD_PAIRS) {
    if (!isReversePair(p.word, p.twin)) bad.push(`${p.word}/${p.twin} is not a reverse pair`);
    if (!p.wordClue || !p.twinClue) bad.push(`${p.word}/${p.twin} is missing a clue`);
    if (p.word.length !== 4 || p.twin.length !== 4) bad.push(`${p.word}/${p.twin} is not 4 letters`);
  }
  return bad;
}
