import express from "express";
import Thread from "../models/Thread.js";
import Message from "../models/Message.js";
import getAIAPIResponse from "../utils/ai.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Get all threads for the authenticated user
router.get("/thread", authenticate, async(req, res) => {
    try {
        const threads = await Thread.find({ userId: req.user.id }).sort({ updatedAt: -1 });
        res.json(threads);
    } catch(err) {
        console.log(err);
        res.status(500).json({ error: "Failed to fetch threads" });
    }
});

// Get messages for a specific thread, verifying ownership
router.get("/thread/:threadId", authenticate, async(req, res) => {
    const { threadId } = req.params;

    try {
        const thread = await Thread.findOne({ threadId, userId: req.user.id });
        if (!thread) {
            return res.status(404).json({ error: "Thread not found or access denied" });
        }

        const messages = await Message.find({ threadId }).sort({ timestamp: 1 });
        res.json(messages);
    } catch(err) {
        console.log(err);
        res.status(500).json({ error: "Failed to fetch chat" });
    }
});

// Delete a specific thread, verifying ownership
router.delete("/thread/:threadId", authenticate, async (req, res) => {
    const { threadId } = req.params;

    try {
        const deletedThread = await Thread.findOneAndDelete({ threadId, userId: req.user.id });

        if (!deletedThread) {
            return res.status(404).json({ error: "Thread not found or access denied" });
        }

        await Message.deleteMany({ threadId });
        res.status(200).json({ success: "Thread deleted successfully" });
    } catch(err) {
        console.log(err);
        res.status(500).json({ error: "Failed to delete thread" });
    }
});

// Rename a specific thread, verifying ownership
router.patch("/thread/:threadId", authenticate, async (req, res) => {
    const { threadId } = req.params;
    const { title } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({ error: "Title is required" });
    }

    try {
        const updatedThread = await Thread.findOneAndUpdate(
            { threadId, userId: req.user.id },
            { title: title.trim(), updatedAt: new Date() },
            { new: true }
        );

        if (!updatedThread) {
            return res.status(404).json({ error: "Thread not found or access denied" });
        }

        res.json(updatedThread);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Failed to update thread" });
    }
});

// Create/update chat messages in a thread
router.post("/chat", authenticate, async(req, res) => {
    console.log("BODY:", JSON.stringify(req.body));
    const { threadId, prompt } = req.body;

    if (!threadId || !prompt) {
        return res.status(400).json({ error: "missing required fields", body: req.body });
    }

    try {
        let thread = await Thread.findOne({ threadId, userId: req.user.id });
        let isNewThread = false;
        let finalTitle = null;

        let assistantReply = await getAIAPIResponse(prompt);
        if (!assistantReply) {
            assistantReply = "I am sorry, but I was unable to retrieve a response from the Nvidia AI service. Please try again.";
        }

        if (!thread) {
            isNewThread = true;
            let threadTitle = prompt;
            try {
                const titlePrompt = `Generate a highly meaningful and context-aware chat title (3-6 words) for this conversation.

User asked: "${prompt}"
AI responded: "${assistantReply}"

Rules:
- Extract the core topic/intent combining both the user's ask and AI's answer
- Be specific and descriptive, not generic (avoid "General Question" or "Help Request")
- Use natural language, capitalize first letter
- No punctuation at the end
- Return ONLY the title, nothing else

Examples:
User: "Write a 100 word essay on the development of India"
AI: "India's development has been rapid..."
=> India Development Essay

User: "Tell me a joke"
AI: "Why did the chicken cross the road?"
=> Chicken Cross Road Joke

User: "Explain quantum computing"
AI: "Quantum computing uses qubits..."
=> Quantum Computing Explained Simply

User: "What is the capital of France?"
AI: "The capital of France is Paris"
=> Capital of France

User: "Write a poem about nature"
AI: "Upon the gentle breeze so light..."
=> Nature Poem Generation

User: "${prompt}"
AI: "${assistantReply}"
=>`;
                const aiTitle = await getAIAPIResponse(titlePrompt);
                if (aiTitle) {
                    threadTitle = aiTitle.trim().replace(/^["']|["']$/g, "");
                }
            } catch (titleErr) {
                console.error("Error generating title:", titleErr);
            }

            finalTitle = threadTitle;
            thread = new Thread({
                threadId,
                userId: req.user.id,
                title: threadTitle
            });
            await thread.save();
        }

        const userMessage = new Message({
            threadId,
            role: "user",
            content: prompt
        });
        await userMessage.save();

        const assistantMessage = new Message({
            threadId,
            role: "assistant",
            content: assistantReply
        });
        await assistantMessage.save();

        if (!isNewThread) {
            await Thread.updateOne({ threadId, userId: req.user.id }, { updatedAt: new Date() });
        }

        res.json({ reply: assistantReply, title: isNewThread ? finalTitle : undefined });
    } catch(err) {
        console.log(err);
        res.status(500).json({ error: "something went wrong" });
    }
});

export default router;

