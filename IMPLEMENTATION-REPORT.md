# HERPATH 2.0 implementation report
**Added:** 3D lessons for PMOS (formerly PCOS), endometriosis, menstrual cycle (day slider, play, hormone chart), fibroids and breast health; guidance panels for women's-health, heart and urinary topics; 3D hero on landing page and dashboard; layered visual styling; AI retry and topic prompts.

**Where:** 3D in `js/sim.js` and `js/topics.js`; AI in `js/ai.js` and `server.py`; styles in `css/polish.css`.

**Preserved:** all original features and storage format (no migration).

**Why earlier changes were hard to see:** the landing page was unchanged and new dashboard cards sat at the bottom. Opening `index.html` directly also leaves AI unavailable; use `python3 server.py`.

**Tested:** original suite 37/37; all 11 simulations open with part clicks, cross-section and zoom button; cycle slider; 390 px overflow on dashboard, simulation and AI; backend request/response with Gemini mocked.

**Not tested / limitations:** live Gemini call; drag, pinch and wheel; WebGL-off fallback; real devices. Models are stylised illustrations, not anatomical scans, and have not had clinical review. New text is English only. No scroll animations.

**Folders:** `css/`, `js/` (`vendor/` holds Three.js), `data/`, `assets/`, `tests/`, `tools/`, `server.py`.
**Run and configure:** see README. **Tests:** `python3 tests/e2e.py`, `python3 tests/test_v2.py`, `python3 tests/test_server.py` (first two need Playwright).

## Blockchain upgrade
**Created:** `blockchain/` (contract, compile, deploy, service, chain script), `js/chain.js`, `BLOCKCHAIN.md`, `requirements.txt`, `tests/test_chain.py`, `tests/test_chain_ui.py`.
**Modified:** `server.py`, `index.html`, `js/app.js`, `.env.example`, `.gitignore`.
**Preserved:** existing pages and local data.
**Network:** local Ganache, chain ID 1337. Not deployed to any public testnet; your address is written to `.env` when you deploy.
**Results:** `test_chain.py` 11/11 passed; UI register, verify and audit flow passed; original suite 37/37 on the final run (36/37 on one earlier run, before an audit-page markup fix).
**Not tested:** consent and doctor steps by clicking in the UI (tested at service level), chain persistence across restarts, Windows, mobile layout of new screens.
**Limitations:** one demo patient and doctor with shared access codes; the server signs for both through unlocked local accounts, so users do not hold their own keys; the master key sits beside the vault; anyone on this computer can reach the local chain; verification covers the stored copy, not a file a user brings; no explorer links or persistent "verified" badge; no AI access to records. Prototype only, with no compliance or security certification. Use test data.
