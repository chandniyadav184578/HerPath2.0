const solc=require('solc'),fs=require('fs'),n='HerPathRegistry';
const out=JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources:{a:{content:fs.readFileSync(__dirname+'/'+n+'.sol','utf8')}},settings:{evmVersion:'paris',optimizer:{enabled:true},outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}})));
if(out.errors?.some(e=>e.severity==='error')){console.log(out.errors);process.exit(1)}
const c=out.contracts.a[n];fs.writeFileSync(__dirname+'/'+n+'.json',JSON.stringify({abi:c.abi,bytecode:c.evm.bytecode.object}));console.log('compiled')
