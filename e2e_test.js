const Web3 = require('web3');
const fs = require('fs');
const path = require('path');

async function main(){
  const provider = process.env.RPC || 'http://127.0.0.1:7545';
  const web3 = new Web3(new Web3.providers.HttpProvider(provider));

  // load artifact
  const artifactPath = path.join(__dirname, '..', 'src', 'js', 'DigitalSignature.json');
  if (!fs.existsSync(artifactPath)){
    console.error('artifact not found at', artifactPath);
    process.exit(1);
  }
  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  const abi = artifact.abi;
  const networks = artifact.networks || {};
  const networkId = Object.keys(networks)[0];
  if (!networkId){
    console.error('No networks entry found in artifact');
    process.exit(1);
  }
  const address = networks[networkId].address;
  if (!address){
    console.error('No contract address found in artifact networks');
    process.exit(1);
  }

  console.log('Using provider', provider);
  console.log('Contract address', address, 'networkId', networkId);

  const accounts = await web3.eth.getAccounts();
  if (!accounts || accounts.length < 2){
    console.error('Need at least 2 accounts from provider');
    process.exit(1);
  }
  console.log('Accounts[0..1]:', accounts[0], accounts[1]);

  const contract = new web3.eth.Contract(abi, address);

  try{
    // register user for accounts[0]
    console.log('Registering user for', accounts[0]);
    const tx1 = await contract.methods.registerUser('E2E Tester A').send({ from: accounts[0], gas: 500000 });
    console.log('registerUser tx hash:', tx1.transactionHash);
  }catch(err){
    console.warn('registerUser may have failed or already registered:', err.message);
  }

  // create a contract with signer accounts[1]
  try{
    // create unique content/title to avoid "content already used" reverts on repeated runs
    const uniqueSuffix = '#' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    const title = 'E2E Title ' + uniqueSuffix;
    const content = 'E2E Content ' + uniqueSuffix;

    console.log('Creating contract (creator=', accounts[0], ', signer=', accounts[1], ') with content:', content);
    const tx = await contract.methods.createContract([accounts[1]], title, content, 1).send({ from: accounts[0], gas: 800000 });
    console.log('createContract tx hash:', tx.transactionHash);

    // find created contract id via getUserCreatedContracts
    const created = await contract.methods.getUserCreatedContracts(accounts[0]).call();
    console.log('getUserCreatedContracts =>', created);
    const id = created && created.length ? created[created.length-1] : null;
    console.log('Using contractId:', id);
    if (!id){
      console.error('No created contract id found');
      return;
    }

    // signer signs
    console.log('Signing contract id', id, 'from', accounts[1]);
    const tx2 = await contract.methods.signContract(id).send({ from: accounts[1], gas: 500000 });
    console.log('signContract tx hash:', tx2.transactionHash);

    // verify (use the same unique content)
    const verified = await contract.methods.verifyContract(id, content).call();
    console.log('verifyContract result:', verified);

    // fetch full contract
    const meta = await contract.methods.getContract(id).call();
    console.log('getContract:', meta);
  }catch(err){
    console.error('E2E script error:', err.message || err);
    process.exit(1);
  }
}

main().then(()=>process.exit(0)).catch(err=>{console.error(err);process.exit(1);});
