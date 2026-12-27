# HERPATH blockchain layer
**Why:** a shared, append-only log lets a patient or doctor check that a file has not changed since registration, and see consent history. It does not prove the content is medically true or who wrote it.

## Run the demo
Needs Python 3.10+ and Node 18+.
```
pip install -r requirements.txt
cd blockchain && npm install && node compile.js && cd ..
cp .env.example .env            # first time only; add your Gemini key if wanted
sh blockchain/start-chain.sh    # terminal 1, keep open
python3 blockchain/deploy.py    # terminal 2, once
python3 server.py               # prints patient and doctor access codes
```
Open http://localhost:8000, go to Care Passport, enter the patient code, register a test file, Verify. Note its reference. Lock, enter the doctor code, request access. Lock, sign in as patient, approve. Sign in as doctor, verify and download. Revoke as patient, then see Blockchain Activity.
To show tampering, add one character to the matching `vault/*.enc` file and press Verify.
On Windows, run the command inside `start-chain.sh` with `node_modules\.bin\ganache` after creating a `vault` folder.

## Workflow
```mermaid
flowchart LR
 U[Browser] -->|file + access code| S[Python server]
 S -->|encrypt| V[(vault: off-chain)]
 S -->|SHA-256 of encrypted file, consent, audit| C[HerPathRegistry contract]
 C -->|hash, consent, events| S -->|result| U
```
1. Register: encrypt, hash, send transaction, wait for confirmation, save.
2. Update: a new encrypted file and hash are appended; old versions stay.
3. Verify: re-hash the stored file and compare with the contract: Verified, Failed, Not registered, or Unavailable.
4. Consent: request, patient approves (7 days), server checks the contract before every doctor access, patient can revoke.

**On-chain:** random reference, hashes, demo account addresses, consent expiry, events, timestamps. **Off-chain:** titles, file names, encrypted files, wrapped keys, purposes.
**Deletion:** removes files and their keys; chain history remains.
**Contract functions:** register, addVersion, hashOf, grantConsent (also updates), revokeConsent, hasConsent, logAccess, logVerification.
