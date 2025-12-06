const DigitalSignature = artifacts.require("DigitalSignature");

module.exports = async function(deployer, network, accounts) {
    console.log('部署网络:', network);
    console.log('可用账户:', accounts);
    
    // 部署合约
    await deployer.deploy(DigitalSignature);
    const digitalSignature = await DigitalSignature.deployed();
    
    console.log('合约部署地址:', digitalSignature.address);
    
    // 自动注册一些测试用户（仅开发环境）
    if (network === 'development' || network === 'ganache') {
        console.log('注册测试用户...');
        
        try {
            // 注册前几个账户
            const testUsers = [
                { address: accounts[0], name: '管理员' },
                { address: accounts[1], name: '用户A' },
                { address: accounts[2], name: '用户B' },
                { address: accounts[3], name: '用户C' }
            ];
            
            for (const user of testUsers) {
                await digitalSignature.registerUser(user.name, { from: user.address });
                console.log(`注册用户: ${user.name} - ${user.address}`);
            }
            
            console.log('测试用户注册完成');
        } catch (error) {
            console.log('测试用户注册失败:', error.message);
        }
    }
};