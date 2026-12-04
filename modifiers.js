// Every instruction the performer can be shown.
//
// Edit the wording freely. [a|b|c] means the seed picks one of the options.
// Adding, removing or reordering entries changes what existing seeds produce.

const KEYS = "[C major|D♭ major|D major|E♭ major|E major|F major|F♯ major|G major|A♭ major|A major|B♭ major|B major"
  + "|C minor|C♯ minor|D minor|E♭ minor|E minor|F minor|F♯ minor|G minor|G♯ minor|A minor|B♭ minor|B minor]";

// Shown with a generated line drawing.
const MELODY_SHAPE = "Shape your melody like this";

// Always appears exactly once, in the second half. Counts as a Melody modifier.
const REFERENCE_ORIGINAL = "Reference original idea";

const MODIFIERS = {
  "Melody": [
    MELODY_SHAPE,
    "Play a “melodic” right hand",
    "No melody",
    "Add grace notes",
    "Melody in the left hand",
    "Call and response between hands",
    "Melody moves only by leaps",
    "Invert current melody",
    "Construct melody from [3|4|5] notes",
    "Emphasize 2 notes",
  ],
  "Note frequency": [
    "Increase frequency of notes",
    "Decrease frequency of notes",
    "Higher note frequency in left hand than right hand",
  ],
  "Tempo": [
    "Accelerando",
    "Ritardando",
    "Instantly much faster",
    "Instantly much slower",
  ],
  "Dynamics": [
    "Add periods of silence",
    "Dramatic dynamics",
    "Diminuendo to near silence",
    "Unexpected accents",
    "Pulsing dynamics",
  ],
  "Meter and rhythm": [
    "Play in 5/4",
    "Play in 3/4",
    "Play in 6/8",
    "Switch meter",
    "Three against two",
    "Play out of time",
    "Emphasize beat 2",
    "Emphasize beat 3",
  ],
  "Key": [
    "Modulate to " + KEYS,
    "Modulate a fifth away",
    "Modulate more than two fifths away",
    "Continuously modulate around circle of 5ths",
  ],
  "Range": [
    "Only play high notes",
    "Only play low notes",
    "Only play top and bottom two octaves",
    "Gradually move up keyboard",
    "Gradually move down keyboard",
    "Jump dramatically around keyboard",
    "Both hands within one octave",
  ],
  "Texture": [
    "Very staccato left hand",
    "Very staccato right hand",
    "Very legato left hand",
    "Very legato right hand",
    "No chords",
    "Play with a sporadic texture",
    "Hands move in opposite directions",
    "Trills and tremolos",
    "Cross hands",
  ],
  "Pedal": [
    "No pedal",
    "Hold pedal a long time",
    "Use pedal exactly half of the time",
  ],
  "Chords": [
    "Include ♭II",
    "Include ♯IV",
    "Include ♭vii",
    "Hold one bass note throughout",
    "Only two chords",
    "Move one chord shape around",
  ],
  "Abstract": [
    "Clouds",
    "Ocean",
    "Space",
    "Mountains",
    "Cave",
    "Play minimalistically",
    "Clockwork",
    "Approaching storm",
    "Lullaby",
    "Stop, then play as if starting a new piece",
  ],
};

const ENDINGS = [
  "End suddenly",
  "Fade out to end",
  "End high",
  "End low",
  "End big",
  "End with your opening idea",
  "End with an idea you created earlier on",
  "End on a single note",
  "End on anything but the I or i chord",
  "Gradually slow to a stop",
];
