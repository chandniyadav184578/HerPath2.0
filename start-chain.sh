#!/bin/sh
cd "$(dirname "$0")/.." && mkdir -p vault && exec blockchain/node_modules/.bin/ganache --chain.chainId 1337 --wallet.deterministic --database.dbPath vault/chain --server.host 127.0.0.1 --server.port 8545
