import { WORDS } from "./wordlist";
import { randomInt } from "crypto";


export default function random_code(): string {
    const id1 = randomInt(0, WORDS.length);
    const id2 = randomInt(0, WORDS.length);
    const id3 = randomInt(0, WORDS.length);

    const room_code = `${WORDS[id1]}-${WORDS[id2]}-${WORDS[id3]}`;

    return room_code;
}
