const puppeteer = require('puppeteer');

(async () => {
  const result = { ok: false };
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    // Increase timeouts for slower environments/CI
    page.setDefaultNavigationTimeout(60000);
    page.setDefaultTimeout(60000);

    // 支持通过 BASE_URL 环境变量指定测试站点，回退到 localhost:3002（lite-server 可能使用 3002）
    const base = process.env.BASE_URL || 'http://localhost:3002';
    const loginUrl = base.replace(/\/$/, '') + '/login.html';
    await page.goto(loginUrl, { waitUntil: 'networkidle2' });

    // Wait for form
    await page.waitForSelector('#authForm');

    const ts = Date.now();
    const username = 'e2e_user_' + ts;
    const password = 'Passw0rd!';

    // Ensure mode = register
    await page.select('#authMode', 'register');
    await page.waitForTimeout?.(200) || await new Promise(r => setTimeout(r,200));

    await page.type('#authUsername', username);
    await page.type('#authPassword', password);
    await page.type('#authPasswordConfirm', password);

    // Set contract path to artifact
    const contractPath = '/js/DigitalSignature.json';
    await page.evaluate((p) => { document.getElementById('contractPath').value = p; }, contractPath);

    // Submit form
    await Promise.all([
      page.click('#authSubmit'),
      page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 15000 }).catch(() => null)
    ]);

    // After submit, either redirected or session set; wait a moment
    await page.waitForTimeout?.(800) || await new Promise(r => setTimeout(r,800));

    // Collect localStorage and window.app info
    const info = await page.evaluate(() => {
      const sessRaw = localStorage.getItem('digsig_session');
      const sess = sessRaw ? JSON.parse(sessRaw) : null;
      const usersRaw = localStorage.getItem('digsig_users');
      const users = usersRaw ? JSON.parse(usersRaw) : null;
      const currentAccount = localStorage.getItem('digsig_current_account') || null;
      const appExists = !!window.app;
      const appAccount = (window.app && window.app.currentAccount) ? window.app.currentAccount : null;
      return { sess, users, currentAccount, appExists, appAccount, location: location.href };
    });

    result.ok = true;
    result.info = info;
    result.username = username;
    result.contractPath = contractPath;

    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('E2E error:', err && err.stack ? err.stack : err);
    process.exitCode = 2;
  } finally {
    await browser.close();
  }
})();
