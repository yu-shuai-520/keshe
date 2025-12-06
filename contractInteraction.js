// 合约交互专用工具函数
class ContractInteraction {
    constructor(web3, contractAddress, contractABI) {
        this.web3 = web3;
        this.contract = new web3.eth.Contract(contractABI, contractAddress);
    }

    // 注册用户
    async registerUser(name, fromAddress) {
        try {
            const result = await this.contract.methods.registerUser(name).send({
                from: fromAddress,
                gas: 300000
            });
            return { success: true, transactionHash: result.transactionHash };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // 创建合同
    async createContract(signers, title, content, expiresInDays, fromAddress) {
        try {
            const result = await this.contract.methods.createContract(
                signers,
                title,
                content,
                expiresInDays
            ).send({
                from: fromAddress,
                gas: 500000
            });
            return { success: true, transactionHash: result.transactionHash };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // 签署合同
    async signContract(contractId, fromAddress) {
        try {
            const result = await this.contract.methods.signContract(contractId).send({
                from: fromAddress,
                gas: 300000
            });
            return { success: true, transactionHash: result.transactionHash };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // 获取合同详情
    async getContract(contractId) {
        try {
            const result = await this.contract.methods.getContract(contractId).call();
            return { success: true, contract: result };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // 获取用户创建的合同
    async getUserCreatedContracts(userAddress) {
        try {
            const result = await this.contract.methods.getUserCreatedContracts(userAddress).call();
            return { success: true, contracts: result };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // 获取待签署合同
    async getUserPendingContracts(userAddress) {
        try {
            const result = await this.contract.methods.getUserPendingContracts(userAddress).call();
            return { success: true, contracts: result };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // 验证合同
    async verifyContract(contractId, content) {
        try {
            const result = await this.contract.methods.verifyContract(contractId, content).call();
            return { success: true, isValid: result };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}