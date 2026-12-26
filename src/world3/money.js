// The money of Chapter 7: real ringgit from the sheet w3-money (made by art/money/cut.py), as Bank Negara Malaysia allows it on a screen: the original design in its
// original colours, not distorted and with nothing on it (Guidelines on Reproduction of Malaysian Currency Image, 1 September 2022, 8.3 and 8.5).
// 'RM5' is a note, '50' a coin of 50 sen, a b at the end means the back.
export const MM = { RM1: [120, 65], RM5: [135, 65], RM10: [140, 65], 5: [17.78, 17.78], 10: [18.8, 18.8], 20: [20.6, 20.6], 50: [22.65, 22.65] };   // Bank Negara: width and height, or diameter, in millimetres
export const isNote = v => /^RM/.test(v), sizeOf = (v, note, coin) => MM[v.replace('b', '')].map(q => q * (isNote(v) ? note : coin));
