"""Deploy the contract to RPC_URL and save CONTRACT_ADDRESS in .env."""
import json, os, re
from web3 import Web3
here = os.path.dirname(os.path.abspath(__file__)); env = os.path.join(here, '..', '.env')
w3 = Web3(Web3.HTTPProvider(os.getenv('RPC_URL', 'http://127.0.0.1:8545')))
a = json.load(open(os.path.join(here, 'HerPathRegistry.json')))
r = w3.eth.wait_for_transaction_receipt(w3.eth.contract(abi=a['abi'], bytecode=a['bytecode']).constructor().transact({'from': w3.eth.accounts[0]}))
assert r.status == 1
old = open(env).read() if os.path.exists(env) else ''
open(env, 'w').write(re.sub(r'(?m)^CONTRACT_ADDRESS=.*\n?', '', old).rstrip('\n') + f'\nCONTRACT_ADDRESS={r.contractAddress}\n')
print('Deployed at', r.contractAddress)
