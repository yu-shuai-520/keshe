// 工具函数
class Utils {
    // 格式化地址显示
    static formatAddress(address, startLength = 6, endLength = 4) {
        if (!address) return '';
        return `${address.substring(0, startLength)}...${address.substring(address.length - endLength)}`;
    }

    // 格式化时间戳
    static formatTimestamp(timestamp) {
        return new Date(timestamp * 1000).toLocaleString('zh-CN');
    }

    // 检查地址有效性
    static isValidAddress(address) {
        return /^0x[a-fA-F0-9]{40}$/.test(address);
    }

    // 生成随机ID（用于测试）
    static generateRandomId() {
        return Math.random().toString(36).substring(2) + Date.now().toString(36);
    }

    // 复制到剪贴板
    static copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            console.log('文本已复制到剪贴板');
        }).catch(err => {
            console.error('复制失败:', err);
        });
    }
}

// 本地存储管理
class StorageManager {
    static setItem(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('存储失败:', error);
            return false;
        }
    }

    static getItem(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('读取存储失败:', error);
            return null;
        }
    }

    static removeItem(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('删除存储失败:', error);
            return false;
        }
    }
}