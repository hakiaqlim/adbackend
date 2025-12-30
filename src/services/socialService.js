const axios = require('axios');

const shareToWhatsApp = async (ad) => {
    console.log(`[Mock WhatsApp] Sharing ad: ${ad.title}`);
    // In a real scenario, this would call WhatsApp Business API
    return { success: true, platform: 'WhatsApp' };
};

const shareToMeta = async (ad) => {
    console.log(`[Mock Meta] Sharing ad to Facebook/Instagram: ${ad.title}`);
    // In a real scenario, this would call Meta Graph API
    return { success: true, platform: 'Meta' };
};

const shareToAll = async (ad) => {
    const results = await Promise.all([
        shareToWhatsApp(ad),
        shareToMeta(ad)
    ]);
    return results;
};

module.exports = { shareToWhatsApp, shareToMeta, shareToAll };
