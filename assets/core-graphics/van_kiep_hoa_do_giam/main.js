import { createMod } from './app.js?enemy-avatar-ready-v1';
import { ASSET_HASHES } from './lib/asset_hashes.js';
const entry = createMod({ base: '', remoteBase: '', version: '2.4.5', localHashes: ASSET_HASHES });
(window.tuTienMods ??= []).push(entry);
