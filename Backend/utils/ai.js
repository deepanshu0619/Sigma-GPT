import "dotenv/config";

const getAIAPIResponse = async (message) => {
    const options = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.NVIDIA_API_KEY}`
        },
        body: JSON.stringify({
            model: "meta/llama-3.1-8b-instruct",
            messages: [{ role: "user", content: message }]
        })
    };
    try {
        const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", options);
        const data = await response.json();
        return data.choices[0].message.content;
    } catch(err) {
        console.log(err);
    }
};

export default getAIAPIResponse;

