import { test, ok, eq } from '../harness.js';
import { pickVoice } from '../../src/systems/voice.js';

const V = (lang, name = lang) => ({ lang, name }), id = V('id-ID', 'Bahasa Indonesia'), odd = V('in_ID', 'Indonesian'), ms = V('ms-MY', 'Bahasa Melayu'), ms_ = V('ms_MY', 'Malay (Malaysia)'), zh = V('zh-CN'), en = V('en-GB');
test('voice: Malay is read only by a Malay voice, never by an Indonesian one', () => {
  eq(pickVoice([zh, id, en], 'ms-MY'), null); eq(pickVoice([odd], 'ms-MY'), null); eq(pickVoice([V('ms-ID', 'Bahasa Indonesia')], 'ms-MY'), null); eq(pickVoice([], 'ms-MY'), null);
  eq(pickVoice([id, zh, ms], 'ms-MY'), ms); eq(pickVoice([id, ms_], 'ms-MY'), ms_); eq(pickVoice([id, V('ms')], 'ms-MY').lang, 'ms');
});
test('voice: Chinese and English are chosen as before', () => {
  eq(pickVoice([id, zh, en], 'zh-CN'), zh); eq(pickVoice([V('zh-TW')], 'zh-CN').lang, 'zh-TW'); eq(pickVoice([en], 'en-US'), en); eq(pickVoice([id], 'en-US'), null); ok(pickVoice([V('en_US')], 'en-US'));
});
