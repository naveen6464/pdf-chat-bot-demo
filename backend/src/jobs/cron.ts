import cron from 'node-cron';
import path from 'path';
import { Document } from '../models/Document';
import { processPdf } from '../services/rag/ingestion';

export const initCronJobs = () => {
  // Run daily at 12:00 AM
  cron.schedule('0 0 * * *', async () => {
    console.log('Running daily ingestion job...');
    const pendingDocs = await Document.find({ status: { $in: ['pending', 'failed'] } });
    
    for (const doc of pendingDocs) {
      doc.status = 'processing';
      await doc.save();

      try {
        const uploadPath = process.env.STORAGE_PATH || './uploads';
        const filePath = path.join(uploadPath, doc.filename);
        
        const chunks = await processPdf(filePath, doc.originalName, doc.tags);
        
        doc.status = 'completed';
        doc.chunkCount = chunks;
        await doc.save();
        console.log(`Successfully ingested ${doc.originalName} with ${chunks} chunks.`);
      } catch (error: any) {
        doc.status = 'failed';
        doc.errorLogs = error.message;
        await doc.save();
        console.error(`Failed to ingest ${doc.originalName}:`, error);
      }
    }
    console.log('Daily ingestion job completed.');
  });
  
  console.log('Cron jobs initialized');
};
