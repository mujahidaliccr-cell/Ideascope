const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static files from the current directory
app.use(express.static(__dirname));

// A highly sophisticated (simulated) evaluation endpoint
app.post('/api/analyze', (req, res) => {
    const { idea, country, city } = req.body;

    if (!idea) {
        return res.status(400).json({ error: 'Idea is required' });
    }

    // Advanced-looking deterministic logic based on the input
    const ideaLength = idea.length;
    const words = idea.split(' ').length;

    // Create a pseudo-hash of the idea string to generate consistent, "intelligent" scores
    let hash = 0;
    for (let i = 0; i < idea.length; i++) {
        hash = ((hash << 5) - hash) + idea.charCodeAt(i);
        hash |= 0; // Convert to 32bit int
    }
    const absHash = Math.abs(hash);

    // Score generation using the hash to feel more deterministic
    const generateScore = (seed, min, max) => {
        const val = ((absHash * seed) % 100) / 100;
        return Math.floor(val * (max - min + 1)) + min;
    };

    const scores = {
        originality: generateScore(13, 60, 95),
        demand: generateScore(27, 50, 98),
        competition: generateScore(31, 30, 85),
        scalability: generateScore(43, 60, 95),
        location: (city || country) ? `${city ? city + ', ' : ''}${country}` : 'Global Market'
    };

    // Calculate a weighted success probability
    scores.success = Math.floor(
        (scores.originality * 0.3) +
        (scores.demand * 0.3) +
        ((100 - scores.competition) * 0.1) +
        (scores.scalability * 0.3)
    );

    // Insights logic based on scores
    let insight = "This idea shows balanced potential across key metrics.";
    if (scores.originality > 85 && scores.scalability > 85) {
        insight = "High viral potential with strong scalability markers. Excellent venture profile.";
    } else if (scores.demand > 85) {
        insight = "Market demand is surging in this sector. Focus on rapid execution to capture audience.";
    } else if (scores.competition > 70) {
        insight = "High competition detected. A unique, defensible value proposition is critical here.";
    } else if (scores.scalability > 85) {
        insight = "Excellent monetization potential. Investors would be highly interested in this model.";
    } else if (scores.originality > 80 && scores.competition < 40) {
        insight = "Blue Ocean opportunity detected! Low competition with high novelty.";
    }

    // Generate specific AI alternatives
    const techTrends = ['AI-driven', 'Blockchain-secured', 'SaaS', 'Mobile-first', 'IoT', 'Platform-as-a-Service'];
    let trend1 = techTrends[generateScore(11, 0, techTrends.length - 1)];
    let trend2 = techTrends[generateScore(19, 0, techTrends.length - 1)];
    while (trend1 === trend2) trend2 = techTrends[(generateScore(19, 0, techTrends.length - 1) + 1) % techTrends.length];

    const alternatives = [
        {
            title: "Platform Pivot",
            text: `Instead of a direct product, build a ${trend1} B2B platform for the ${scores.location} market.`,
            theme: "neon-blue"
        },
        {
            title: "Vertical Integration",
            text: `Control the supply chain in ${scores.location} to increase margins by ${generateScore(7, 15, 45)}%.`,
            theme: "neon-purple"
        },
        {
            title: "Strategic Partnership",
            text: `Partner with local tech hubs to scale adoption 3x faster in target segments.`,
            theme: "neon-cyan"
        },
        {
            title: "Direct-to-Consumer",
            text: `Launch a ${trend2} subscription model specifically optimized for users in ${scores.location}.`,
            theme: "neon-pink"
        }
    ];

    // Select 2 deterministic alternatives
    const selectedAlternatives = [
        alternatives[generateScore(3, 0, 1)],
        alternatives[generateScore(5, 2, 3)]
    ];

    // A bit of delay to simulate deep analysis processing
    setTimeout(() => {
        res.json({
            scores,
            insight,
            alternatives: selectedAlternatives
        });
    }, 1500); // 1.5 seconds delay for realistic "thinking"
});

// Fallback to index.html for SPA routing if needed
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`IdeaScope AI Server running on http://localhost:${PORT}`);
});
