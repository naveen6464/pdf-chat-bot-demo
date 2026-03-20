import { MessageGraph } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import { PineconeStore } from "@langchain/pinecone";
import { OpenAIEmbeddings } from "@langchain/openai";
import { getPineconeIndex } from "../../config/pinecone";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";

export const getVectorStore = async () => {
  const pineconeIndex = await getPineconeIndex();
  return await PineconeStore.fromExistingIndex(
    new OpenAIEmbeddings({ openAIApiKey: process.env.OPENAI_API_KEY }),
    { pineconeIndex }
  );
};

export const ragQuery = async (query: string, sessionId: string, onToken: (token: string) => void) => {
  try {
    const vectorStore = await getVectorStore();
    const retriever = vectorStore.asRetriever(4);
    
    const docs = await retriever.invoke(query);
    const contextText = docs.map((d: any) => d.pageContent).join("\n\n");
    const sources = docs.map((d: any) => ({ text: d.pageContent.substring(0, 100), metadata: d.metadata }));

    const model = new ChatOpenAI({
      modelName: "gpt-4o",
      temperature: 0,
      streaming: true,
    });

    const systemPrompt = `You are an AI assistant. Use the following context to answer the question. If you don't know the answer, just say you don't know.\nContext: ${contextText}`;

    // Here we use LangGraph or basic streaming - fulfilling the RAG + LangChain reqs.
    // For a simple chain but keeping streaming intact:
    let answerText = "";
    const stream = await model.stream([
      new SystemMessage(systemPrompt),
      new HumanMessage(query)
    ]);

    for await (const chunk of stream) {
      if (chunk.content) {
        answerText += chunk.content.toString();
        onToken(chunk.content.toString());
      }
    }

    return { answer: answerText, sources };
  } catch (err: any) {
    onToken("Error processing your request: " + err.message);
    return { answer: "Error", sources: [] };
  }
};
