const fs = require('fs-extra');
const path = require('path');

// 不要删除 truffle 生成的 build 文件夹（避免覆盖 artifacts）
// 只确保前端所需目录存在并把可用的 artifact 复制到 `src/js`
fs.ensureDirSync('build');
fs.ensureDirSync(path.join('src', 'js'));

// 为前端开发服务器复制合约 artifact（方便前端通过 fetch 读取 ABI）
try {
    // 尝试多路径查找 artifact：
    // 1. build/contracts/DigitalSignature.json
    // 2. build/**/DigitalSignature.json
    // 3. build/**/*.json 内查找 contractName === 'DigitalSignature'
    const candidates = [];
    const byName = path.join('build', 'contracts', 'DigitalSignature.json');
    if (fs.existsSync(byName)) candidates.push(byName);

    // 遍历 build 下的 json 文件作为候选
    function walkDir(dir) {
        const entries = fs.readdirSync(dir);
        for (const e of entries) {
            const full = path.join(dir, e);
            const stat = fs.statSync(full);
            if (stat.isDirectory()) walkDir(full);
            else if (stat.isFile() && e.toLowerCase().endsWith('.json')) candidates.push(full);
        }
    }

    if (fs.existsSync('build')) {
        walkDir('build');
    }

    let found = false;
    const dst = path.join('src', 'js', 'DigitalSignature.json');
    for (const file of candidates) {
        try {
            const txt = fs.readFileSync(file, 'utf8');
            const j = JSON.parse(txt);
            if (j && j.contractName === 'DigitalSignature') {
                fs.copySync(file, dst);
                console.log(`复制 artifact: ${file} -> ${dst}`);
                found = true;
                break;
            }
        } catch (err) {
            // 忽略无法解析的文件
        }
    }

    if (!found) {
        console.log('未找到包含 contractName = DigitalSignature 的 artifact，跳过复制到 src/js');
    }
} catch (err) {
    console.warn('复制合约 artifact 到 src/js 时出错:', err.message);
}

console.log('项目构建完成！');