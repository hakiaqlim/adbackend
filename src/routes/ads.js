const express = require('express');
const Ad = require('../models/Ad');
const { generateAdContent } = require('../services/aiService');
const { shareToAll } = require('../services/socialService');
const jwt = require('jsonwebtoken');
const { upload } = require('../services/cloudinaryService');
const fs = require('fs');
const path = require('path');
const logFile = path.join(__dirname, '../../logs.txt');

const log = (msg) => {
    const entry = `${new Date().toISOString()} - ${msg}\n`;
    fs.appendFileSync(logFile, entry);
};

const router = express.Router();

// Middleware to verify JWT
const authenticate = (req, res, next) => {
    log('Authenticate middleware hit');
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];

    if (!token || token === 'null' || token === 'undefined') {
        log(`Unauthorized access attempt: token is ${token}`);
        return res.status(401).json({ error: 'Authentication required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (err) {
        log(`Token verification failed: ${err.message}`);
        res.status(401).json({ error: 'Invalid or expired token' });
    }
};

// Create Ad
router.post('/', authenticate, upload.array('media', 5), async (req, res) => {
    log('POST /api/ads hit - Starting ad creation');
    try {
        const { title, category, subCategory, price } = req.body;
        log(`Creating ad: ${title} in ${category}`);

        // Handle media from Cloudinary (Multer)
        const mediaUrls = req.files ? req.files.map(file => file.path) : [];
        log(`Uploaded ${mediaUrls.length} files`);

        // Auto-generate content
        log('Generating AI content...');
        const aiContent = await generateAdContent(title, category, price);
        log('AI content generated successfully');

        const ad = new Ad({
            title,
            description: aiContent.description,
            price: parseFloat(price),
            category,
            subCategory,
            media: mediaUrls,
            hashtags: aiContent.hashtags,
            userId: req.userId,
        });

        await ad.save();
        log(`Ad saved to DB: ${ad._id}`);

        await shareToAll(ad);
        log('Ad shared to social platforms');

        res.status(201).json(ad);
    } catch (error) {
        log(`Error in POST /api/ads: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
});

// List Ads (Newest First)
router.get('/', async (req, res) => {
    log('GET /api/ads hit');
    try {
        const ads = await Ad.find().sort({ createdAt: -1 }).populate('userId', 'email');
        log(`Found ${ads.length} ads`);
        res.json(ads);
    } catch (error) {
        log(`Error fetching ads: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
});

// Get My Ads Count
router.get('/my-count', authenticate, async (req, res) => {
    try {
        const count = await Ad.countDocuments({ userId: req.userId });
        res.json({ count });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
