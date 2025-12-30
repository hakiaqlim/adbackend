
const OpenAI = require('openai');

const getOpenAIClient = () => {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key') {
        return null;
    }
    return new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });
};

const generateAdContent = async (title, category, price) => {
    const openai = getOpenAIClient();
    if (!openai) {
        // Mock response if API key is not set
        return {
            description: `Premium ${title} available in ${category} for just $${price}! Don't miss out on this amazing deal.`,
            hashtags: ['#deal', '#sale', category.toLowerCase().replace(/\s/g, ''), title.toLowerCase().replace(/\s/g, '')]
        };
    }

    const prompt = `Create an attractive advertisement description and 5 related hashtags for the following product:
  Title: ${title}
  Category: ${category}
  Price: ${price}
  
  Format:
  Description: [The description]
  Hashtags: #tag1 #tag2 #tag3 #tag4 #tag5`;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
        });

        const text = response.choices[0].message.content;
        const descMatch = text.match(/Description: (.*)/i);
        const hashMatch = text.match(/Hashtags: (.*)/i);

        return {
            description: descMatch ? descMatch[1] : text,
            hashtags: hashMatch ? hashMatch[1].split(' ') : [],
        };
    } catch (error) {
        console.error('OpenAI API Error, falling back to mock content:', error.message);
        // Fallback to mock content if OpenAI hits quota (429) or other errors
        return {
            description: `Premium ${title} available in ${category} for just $${price}! Don't miss out on this amazing deal.`,
            hashtags: ['#deal', '#sale', category.toLowerCase().replace(/\s/g, ''), title.toLowerCase().replace(/\s/g, '')]
        };
    }
};

module.exports = { generateAdContent };
