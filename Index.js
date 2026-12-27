const express = require('express');
const cors = require('cors');
const noblox = require('noblox.js');

const app = express();
app.use(cors());
app.use(express.json());

async function loginBot() {
    try {
        await noblox.setCookie(process.env.ROBLOX_COOKIE);
        const user = await noblox.getCurrentUser();
        console.log(`Bot ready! Logged in as: ${user.UserName}`);
    } catch (err) {
        console.error("Cookie Error! Please update ROBLOX_COOKIE:", err.message);
    }
}
loginBot();

app.post('/withdraw', async (req, res) => {
    const { gamepassId, robuxAmount } = req.body;

    if (!gamepassId || !robuxAmount) {
        return res.status(400).json({ success: false, message: "Gamepass ID এবং Robux পরিমাণ দিন।" });
    }

    try {
        const passInfo = await noblox.getGamePassProductInfo(Number(gamepassId));

        if (!passInfo || !passInfo.PriceInRobux) {
            return res.status(400).json({ success: false, message: "গেমপাসটি বিক্রির জন্য (On Sale) রাখা হয়নি।" });
        }

        if (passInfo.PriceInRobux !== Number(robuxAmount)) {
            return res.status(400).json({ 
                success: false, 
                message: `গেমপাসের দাম ঠিক ${robuxAmount} Robux হতে হবে (বর্তমানে আছে ${passInfo.PriceInRobux} Robux)।` 
            });
        }

        await noblox.buy(passInfo.ProductId, Number(robuxAmount));
        return res.json({ success: true, message: "সফল! আপনার গেমপাস কেনা হয়ে গেছে।" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "পেমেন্ট ব্যর্থ হয়েছে: " + error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
