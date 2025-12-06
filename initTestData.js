const DigitalSignature = artifacts.require("DigitalSignature");

module.exports = async function(callback) {
    try {
        const digitalSignature = await DigitalSignature.deployed();
        const accounts = await web3.eth.getAccounts();
        
        console.log('初始化测试数据...');
        
        // 创建测试合同
        const testContract = await digitalSignature.createContract(
            [accounts[1], accounts[2]], // 签约方
            "测试合同",                  // 标题
            "这是一份测试合同内容，用于演示系统功能。", // 内容
            30,                         // 30天有效期
            { from: accounts[0] }
        );
        
        console.log('测试合同创建成功:', testContract.logs[0].args.contractId.toString());
        console.log('测试数据初始化完成！');
        
        callback();
    } catch (error) {
        console.error('初始化失败:', error);
        callback(error);
    }
};