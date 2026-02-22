const TEXT_MODEL = "meta-llama/Llama-3.2-3B-Instruct";
const VISION_MODEL = "meta-llama/Llama-3.2-11B-Vision-Instruct";
const HF_API_URL = "/hf-api/v1/chat/completions";
const API_KEY = import.meta.env.VITE_HF_API_KEY;

export const sendMessageToHF = async (message, history = [], onChunk, imageData = null) => {
    // Select model based on whether an image is present
    const MODEL_ID = imageData ? VISION_MODEL : TEXT_MODEL;

    console.log("HF Streaming Request:", { endpoint: HF_API_URL, model: MODEL_ID, hasImage: !!imageData });

    const messages = history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.text
    }));

    // Construct content block (text + optional image)
    const content = [];
    if (imageData) {
        content.push({
            type: "image_url",
            image_url: { url: imageData } // base64 data
        });
    }
    content.push({ type: "text", text: message });

    messages.push({ role: 'user', content });

    try {
        const response = await fetch(HF_API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: MODEL_ID,
                messages: messages,
                max_tokens: 2000,
                stream: true
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `API Error ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split("\n");

            for (const line of lines) {
                if (!line.trim() || line.trim() === "data: [DONE]") continue;

                if (line.startsWith("data: ")) {
                    try {
                        const json = JSON.parse(line.replace("data: ", ""));
                        const delta = json.choices[0]?.delta?.content || "";
                        if (delta) {
                            fullContent += delta;
                            if (onChunk) onChunk(fullContent);
                        }
                    } catch (e) {
                        // Ignore parse errors from partial chunks
                    }
                }
            }
        }

        return fullContent;
    } catch (error) {
        console.error("Streaming Error:", error);
        throw error;
    }
};
