import { Document as LlamaDocument } from 'langchain/document';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { OpenAIEmbeddings } from '@langchain/openai';
import { PineconeStore } from '@langchain/pinecone';
import { getPineconeIndex } from '../../config/pinecone';
// @ts-ignore
import pdfParse from 'pdf-parse';
import fs from 'fs';

export const processPdf = async (filePath: string, filename: string, tags: string[] = []) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);
    
    const rawDocument = new LlamaDocument({
      pageContent: pdfData.text,
      metadata: { source: filename, tags }
    });

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    
    const docs = await splitter.splitDocuments([rawDocument]);
    const pineconeIndex = await getPineconeIndex();
    
    await PineconeStore.fromDocuments(
      docs, 
      new OpenAIEmbeddings({ openAIApiKey: process.env.OPENAI_API_KEY }),
      { pineconeIndex }
    );

    return docs.length;
  } catch (error) {
    console.error('Error processing PDF:', error);
    throw error;
  }
};
