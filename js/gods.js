// gods.js - God definitions with powers
const GOD_LIST = [
    {
        name: "Mortal",
        power: "No special power."
    },
    {
        name: "Achilles",
        power: "Your Turn (Once Per Game): Build before and after moving."
    },
    {
        name: "Adonis",
        power: "End of Your Turn (Once Per Game): Move an opponent worker neighboring your moved worker."
    },
    {
        name: "Aeolus",
        power: "Every Move: Workers cannot move opposing the wind direction."
    },
    {
        name: "Agamemnon",
        power: "Setup: Place Soldiers (non-worker pieces) on the board."
    },
    {
        name: "Aloadae",
        power: "Alternative Turn: Build before moving, then move all workers."
    },
    {
        name: "Antaeus",
        power: "End of Your Turn: If your unmoved worker is on ground level, take a bonus turn."
    },
    {
        name: "Aphrodite",
        power: "Opponent's Turn: Each opponent worker which neighbors one of your workers at the start of their turn must also neighbor one of your workers at the end of their turn (even a turn that ends the game)."
    },
    {
        name: "Apollo",
        power: "Your Move: Your worker may move into an opponent worker's space on the same or lower level by forcing their worker to your original space."
    },
    {
        name: "Arachne",
        power: "Setup: Place the 8 weave tokens on this card. End of Your Turn: You may take a weave token from this card and place it on an unoccupied neighboring space at the same or lower level as your unmoved worker. At Any Time: Weave tokens are returned to this card when built upon. Opponent's Move: Opponent workers cannot move out of spaces with weave tokens."
    },
    {
        name: "Ares",
        power: "End of Turn: Remove a block neighboring your unmoved worker."
    },
    {
        name: "Artemis",
        power: "Your Move: Your worker may move one additional time, but not back to its starting space."
    },
    {
        name: "Asklepios",
        power: "Your Build: Build a block under a neighboring worker instead of normal building."
    },
    {
        name: "Asteria",
        power: "End of Your Turn: If one of your workers moved down a level this turn, you may build a dome in any unoccupied space (regardless of its level)."
    },
    {
        name: "Atalanta",
        power: "Your Move (Once Per Game): Your worker moves any number of additional times."
    },
    {
        name: "Athena",
        power: "Opponent's Turn: If one of your workers moved up a level on your last turn, opponent workers cannot move up a level this turn."
    },
    {
        name: "Atlas",
        power: "Your Build: Your worker may build a dome at any level."
    },
    {
        name: "Aurae",
        power: "Setup: After placing your workers, roll the die. End of Your Turn: Each of your workers may move any number of times in the direction shown by the die. You cannot win with these extra moves. Then you may roll the die."
    },
    {
        name: "Bellerophon",
        power: "Your Move (Once Per Game): Your worker may move up two levels."
    },
    {
        name: "Bia",
        power: "Setup: Players place their workers in clockwise order starting with you. After you Move: If the next neighboring space in the same direction as your move has an opponent's worker (at any level), that worker is removed from the game."
    },
    {
        name: "Boreas",
        power: "Start of Turn: Remove opponent workers to the North."
    },
    {
        name: "Castor & Pollux",
        power: "Alternative Turn (optional): You may either move all of your workers and not build with any of them, or move none of your workers and build with all of them."
    },
    {
        name: "Cerberus",
        power: "Setup: Place 3 workers of your color. End of Your Turn: If all three of your workers are not on the ground level, any opponent workers neighboring all three are removed."
    },
    {
        name: "Charon",
        power: "Your Move: You may choose not to move and instead force a neighboring opponent worker to the space directly on the other side of your worker, if unoccupied."
    },
    {
        name: "Charybdis",
        power: "At All Times: Workers moving into a whirlpool are forced to the other."
    },
    {
        name: "Chronus",
        power: "Alternative Win Condition: You also win if there are at least 4 complete towers on the board at the end of your turn."
    },
    {
        name: "Clio",
        power: "Opponent's Turn: Ancient coin spaces are frozen."
    },
    {
        name: "Daedalus",
        power: "End of Turn: Build blocks/domes from your stored tower."
    },
    {
        name: "Demeter",
        power: "Your Build: Your worker may build one additional time, but not on the same space."
    },
    {
        name: "Dionysus",
        power: "Your Build: Each time a worker you control creates a complete tower, you may take an additional turn using an opponent's worker instead of your own. No player can win during these additional turns."
    },
    {
        name: "Dryads",
        power: "Start of Your Turn: You must roll the die. End of Your Turn: You may force one of your workers to an unoccupied neighboring space at any level in the direction shown by the die."
    },
    {
        name: "Echo",
        power: "At All Times: Duplicates another god's power."
    },
    {
        name: "Eirene",
        power: "End of Turn: Build in all spaces neighboring both your moved worker and an opponent worker."
    },
    {
        name: "Enodia",
        power: "Alternative Win: Control all corners of a 3x3 square with domes/workers."
    },
    {
        name: "Eris",
        power: "Alternative Turn (optional): You may move and build (and even win!) with an opponent's worker as if it was your own, as long as it is not the worker they most recently moved."
    },
    {
        name: "Eros",
        power: "Setup: Place your workers anywhere along opposite edges of the board. Alternative Win Condition: You also win if at the end of your turn, all of your workers are on level-1 blocks that neighbor each other. (For 3-player games, the neighboring spaces must be on the same level, but at any height.)"
    },
    {
        name: "Europa & Talus",
        power: "End of Turn: Relocate Talus (frozen space)."
    },
    {
        name: "Gaea",
        power: "Every Build: Place workers near newly built domes."
    },
    {
        name: "Graeae",
        power: "Your Build: Build with a different worker than the one moved."
    },
    {
        name: "Gryphus",
        power: "Alternative Turn: Force a worker onto a dome, remove it, then move/build."
    },
    {
        name: "Hades",
        power: "Opponent's Turn: Opponent workers cannot move down to lower levels."
    },
    {
        name: "Harpies",
        power: "Opponent's Turn: Workers forced to keep moving in the same direction."
    },
    {
        name: "Hecate",
        power: "Setup: Hide the mini-map behind the shield. After others place workers, place yours as secret markers. Your Turn: Move a marker on the mini-map. At All Times: Opponent plays conflicting with your hidden workers are canceled."
    },
    {
        name: "Helios",
        power: "Your Turn: Move onto the sun token to teleport and build."
    },
    {
        name: "Hephaestus",
        power: "Your Build: Build an extra block on top of your first."
    },
    {
        name: "Hera",
        power: "Opponent's Turn: An opponent cannot win by moving into a perimeter space."
    },
    {
        name: "Heracles",
        power: "Alternative Build (Once Per Game): Build multiple domes."
    },
    {
        name: "Hermes",
        power: "Your Turn: Workers may move multiple times if they don't change levels."
    },
    {
        name: "Hesperides",
        power: "End of Turn: Move a worker in the die's direction."
    },
    {
        name: "Hestia",
        power: "Your Build: Build one additional time, not on a perimeter space."
    },
    {
        name: "Hippolyta",
        power: "At All Times: Non-female workers move diagonally."
    },
    {
        name: "Hydra",
        power: "End of Your Turn: Place or remove Hydra heads based on adjacency."
    },
    {
        name: "Hypnus",
        power: "Start of Opponent's Turn: If one of their workers is higher than all others, it cannot move."
    },
    {
        name: "Iris",
        power: "Your Move: If there is a worker neighboring your worker and the space on the opposite side of it is unoccupied, your worker may move to that space, regardless of its level."
    },
    {
        name: "Jason",
        power: "Alternative Turn: Place a worker from your card onto the board and build."
    },
    {
        name: "Khione",
        power: "End of Your Turn: Freeze a neighboring space in the die's direction."
    },
    {
        name: "Kratos",
        power: "End of Your Turn: Force blocks to shift orthogonally."
    },
    {
        name: "Limus",
        power: "Opponent's Turn: Opponent workers cannot build on spaces neighboring your workers, unless building a dome."
    },
    {
        name: "Maenads",
        power: "End of Your Turn: Opponent loses if their worker neighbors yours on opposite sides."
    },
    {
        name: "Medea",
        power: "End of Your Turn: Remove blocks from under neighboring workers."
    },
    {
        name: "Medusa",
        power: "End of Your Turn: For each opponent, you may choose one of their workers who neighbors any of your workers and is at a lower level. The chosen workers are removed from the game and replaced with domes."
    },
    {
        name: "Melpomene",
        power: "Alternative Win: All your workers neighbor higher opponent workers."
    },
    {
        name: "Metis",
        power: "Start of Your Turn: You must roll the die. End of Your Turn: You may select an unoccupied space that neighbors one of your workers. If the number on the die matches the number of blocks in that space, build a dome there."
    },
    {
        name: "Minotaur",
        power: "Your Move: Your worker may move onto an opponent worker's space by forcing them one space in the same direction you moved, to an unoccupied space at any level. (Reminder: To win, a worker must move up to the third level, not be forced up.)"
    },
    {
        name: "Mnemosyne",
        power: "Setup: Hide the mini-map with 2 worker markers. End of Your Turn: Make/Recall a Memory to secretly record or force worker positions."
    },
    {
        name: "Moerae",
        power: "Setup: Secretly mark a 2x2 area. Alternative Win Condition: If an opponent wins by moving into this area, you win instead."
    },
    {
        name: "Moros",
        power: "Win Restriction: Win only if two workers reach third level."
    },
    {
        name: "Morpheus",
        power: "Setup: Collect dream tokens (max 8). Your Build: Spend tokens to build instead of normal building."
    },
    {
        name: "Nemesis",
        power: "End of Your Turn: If an opponent has no workers neighboring yours, swap spaces with them."
    },
    {
        name: "Nike",
        power: "Opponent's Turn: If your worker moved down, opponents cannot move up."
    },
    {
        name: "Oceanids",
        power: "Setup: After placing your workers, roll the die. Start of Your Turn: Add 1 to the number shown on the die for each of your workers on the perimeter. If the result is 3 or more, you must take a single bonus turn after this one. You cannot win on the bonus turn. End of Your Turn (not your bonus turn): You must roll the die."
    },
    {
        name: "Oceanus",
        power: "Your Turn: You must complete a move and build with each of your workers. Win Restriction: You cannot win normally. To win, two of your workers must move up to the third level during the same turn."
    },
    {
        name: "Odysseus",
        power: "End of Turn: Force workers in the die's direction."
    },
    {
        name: "Oreads",
        power: "Setup: After placing your workers, roll the die. End of Your Turn: You may build in the direction shown by the die with any number of your workers. Then you may roll the die."
    },
    {
        name: "Orpheus & Eurydice",
        power: "End of Turn: If your male worker moved higher than your female worker, move/build with the female."
    },
    {
        name: "Pan",
        power: "Alternative Win Condition: You can also win by moving your worker down two or more levels."
    },
    {
        name: "Pandora",
        power: "Alternative Turn: Reveal the die to force workers in its direction."
    },
    {
        name: "Pegasus",
        power: "Your Move: Your worker may move up more than one level, but cannot win by doing so."
    },
    {
        name: "Persephone",
        power: "Opponent's Turn: At least one worker must move up a level if possible."
    },
    {
        name: "Perseus",
        power: "End of Your Turn (Once Per Game): Move one of your workers one, two, or three consecutive times into spaces occupied by other workers, and then make a move to an unoccupied space."
    },
    {
        name: "Phobos",
        power: "End of Your Turn: Force an opponent's worker one space directly away from your unmoved worker."
    },
    {
        name: "Pleiades",
        power: "Start of Turn: Force a low-level worker to a level-1 block."
    },
    {
        name: "Polyhymnia",
        power: "Your Move: Move again if entering a sacred token space."
    },
    {
        name: "Polyphemus",
        power: "End of Your Turn (Once Per Game): Build up to 2 domes at any level on any unoccupied spaces anywhere on the board."
    },
    {
        name: "Poseidon",
        power: "End of Turn: Ground-level unmoved worker builds twice."
    },
    {
        name: "Prometheus",
        power: "Alternative Turn: Build, move, and build again without moving up."
    },
    {
        name: "Proteus",
        power: "After Your Move: Force another worker into your vacated space."
    },
    {
        name: "Pythia",
        power: "Before Your Move: Players pre-select workers to move."
    },
    {
        name: "Scylla",
        power: "After Your Move: You may choose one opponent worker who neighbors the space you moved out of. They are forced into it (regardless of its height)."
    },
    {
        name: "Selene",
        power: "Alternative Build: Build a dome neighboring your female worker."
    },
    {
        name: "Siren",
        power: "Your Move: Force opponent workers South instead of moving."
    },
    {
        name: "Sisyphus",
        power: "Setup: Place the boulder. End of Turn: Move the boulder if workers neighbor it. Alternative Win: Boulder reaches third level."
    },
    {
        name: "Stymphalians",
        power: "Your Move: Workers must move 2-3 spaces, avoiding starting area."
    },
    {
        name: "Tartarus",
        power: "Setup: Secretly mark the Abyss. Loss Condition: Any worker entering the Abyss loses immediately."
    },
    {
        name: "Terpsichore",
        power: "Your Turn: All workers must move and then build (or lose)."
    },
    {
        name: "Theseus",
        power: "End of Your Turn (Once Per Game): Remove opponent workers neighboring yours if 2+ levels higher."
    },
    {
        name: "Triton",
        power: "Your Move: Each time your worker moves into a perimeter space, the worker may immediately move again."
    },
    {
        name: "Tyche",
        power: "Start of Turn: Force a neighboring worker to a die-leveled space."
    },
    {
        name: "Typhon",
        power: "Alternative Moves: Force domes into vacated spaces or leap onto domes to displace them."
    },
    {
        name: "Urania",
        power: "Your Turn: Move/build off the board's edge to the opposite side."
    },
    {
        name: "Zeus",
        power: "Your Build: You may choose not to build normally, and instead build a block underneath your moved worker. (Reminder: To win, you must move up to the third level, not build up to it.)"
    }
];

// Helper function to get god by name
function getGodByName(name) {
    return GOD_LIST.find(god => god.name.toLowerCase() === name.toLowerCase()) || GOD_LIST[0]; // Return Mortal if not found
}

// Helper function to get just the names (for backward compatibility)
function getGodNames() {
    return GOD_LIST.map(god => god.name);
}
