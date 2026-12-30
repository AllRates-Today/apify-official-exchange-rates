import { Actor, log } from 'apify';
import { fetchRates } from './rates.js';

await Actor.init();
const { banks = ['ecb'], source, target, apiKey } = (await Actor.getInput()) ?? {};
if (Boolean(source) !== Boolean(target)) {
    await Actor.fail('Set both "From currency" and "To currency", or leave both empty.');
}

let saved = 0;
for (const bank of banks) {
    try {
        const rows = await fetchRates(bank, { source, target, apiKey });
        await Actor.pushData(rows);
        saved += rows.length;
        log.info(`${bank}: ${rows.length} rate(s) for ${rows[0]?.rateDate}`);
    } catch (err) {
        log.warning(err.message);
    }
}
if (saved === 0) await Actor.fail('No rates were returned. See the log for the reason for each source.');
await Actor.exit(`${saved} rate(s) saved`);
