
import { NextApiRequest, NextApiResponse } from 'next';
import { promises as fs } from 'fs';
import { exec } from 'child_process';
import { promisify } from 'util';
import formidable from 'formidable';
import path from 'path';

const execAsync = promisify(exec);

// Disable the default body parser
export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  // Ensure the necessary directories exist
  const tempDir = path.join(process.cwd(), 'temp');
  const outputDir = path.join(process.cwd(), 'public', 'images');
  await fs.mkdir(tempDir, { recursive: true });
  await fs.mkdir(outputDir, { recursive: true });

  const form = formidable({ 
    uploadDir: tempDir,
    keepExtensions: true,
    maxFileSize: 1024 * 1024 * 1024, // 1GB limit
  });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error('Form parsing error:', err);
      return res.status(500).json({ error: 'Error processing file upload.' });
    }

    const videoFile = files.video;

    if (!videoFile) {
      return res.status(400).json({ error: 'No video file uploaded.' });
    }
    
    const uploadedFile = Array.isArray(videoFile) ? videoFile[0] : videoFile;
    const tempPath = uploadedFile.filepath;
    const imageName = `frame-${Date.now()}.jpg`;
    const outputPath = path.join(outputDir, imageName);
    const publicImagePath = `/images/${imageName}`;

    try {
      // Use ffmpeg to extract the last frame
      const command = `ffmpeg -i "${tempPath}" -vf "select='eq(n,N-1)'" -q:v 1 "${outputPath}"`;
      await execAsync(command);

      // Send the path to the generated image back to the client
      res.status(200).json({ imagePath: publicImagePath });

    } catch (error) {
      console.error('FFmpeg execution error:', error);
      res.status(500).json({ error: 'Failed to extract frame from video.' });
    } finally {
      // Clean up the temporary video file
      await fs.unlink(tempPath).catch(e => console.error('Cleanup error:', e));
    }
  });
}
