import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { writeFile, readdir, readFile } from 'fs/promises';
import { join } from 'path';
import AdmZip from 'adm-zip';

// In-memory job storage (in production, use Redis or database)
const jobs = new Map<string, any>();

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const type = formData.get('type') as string;

    const jobId = `job-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    let files: Array<{ name: string; buffer: Buffer }> = [];

    if (type === 'zip') {
      const zipFile = formData.get('file') as File;

      if (!zipFile) {
        return NextResponse.json({ error: 'No ZIP file provided' }, { status: 400 });
      }

      // Extract ZIP file
      const zipBytes = await zipFile.arrayBuffer();
      const zip = new AdmZip(Buffer.from(zipBytes));
      const zipEntries = zip.getEntries();

      for (const entry of zipEntries) {
        if (!entry.isDirectory && /\.(jpg|jpeg|png|webp)$/i.test(entry.entryName)) {
          files.push({
            name: entry.entryName,
            buffer: entry.getData(),
          });
        }
      }
    } else if (type === 'folder') {
      const folderPath = formData.get('path') as string;

      if (!folderPath) {
        return NextResponse.json({ error: 'No folder path provided' }, { status: 400 });
      }

      // Read files from folder
      const fileNames = await readdir(folderPath);

      for (const fileName of fileNames) {
        if (/\.(jpg|jpeg|png|webp)$/i.test(fileName)) {
          const filePath = join(folderPath, fileName);
          const buffer = await readFile(filePath);
          files.push({
            name: fileName,
            buffer,
          });
        }
      }
    }

    if (files.length === 0) {
      return NextResponse.json({
        error: 'No valid image files found'
      }, { status: 400 });
    }

    // Initialize job
    jobs.set(jobId, {
      total: files.length,
      processed: 0,
      results: [],
      status: 'processing',
    });

    // Process files asynchronously
    processFilesAsync(jobId, files);

    return NextResponse.json({
      success: true,
      jobId,
      total: files.length,
    });

  } catch (error) {
    console.error('Bulk process error:', error);
    return NextResponse.json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

async function processFilesAsync(jobId: string, files: Array<{ name: string; buffer: Buffer }>) {
  const job = jobs.get(jobId);
  if (!job) return;

  const picsartApiKey = process.env.PICSART_API_KEY || 'paat-e78KDId4OWSzudCtBpg5UUPFB1T';

  for (const file of files) {
    try {
      // Call PicsArt API for upscaling
      const formData = new FormData();
      const blob = new Blob([file.buffer], { type: 'image/jpeg' });
      formData.append('image', blob, file.name);
      formData.append('upscale_factor', '2');

      const response = await fetch('https://api.picsart.io/tools/1.0/upscale', {
        method: 'POST',
        headers: {
          'X-Picsart-API-Key': picsartApiKey,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        const imageUrl = result.data?.url;

        if (imageUrl) {
          // Download upscaled image
          const imageResponse = await fetch(imageUrl);
          const imageBuffer = await imageResponse.arrayBuffer();

          // Save to public folder
          const filename = `upscaled-${Date.now()}-${file.name}`;
          const publicPath = join(process.cwd(), 'public', 'uploads', filename);
          await writeFile(publicPath, Buffer.from(imageBuffer));

          job.results.push({
            filename: file.name,
            status: 'success',
            url: `/uploads/${filename}`,
          });
        } else {
          job.results.push({
            filename: file.name,
            status: 'failed',
            error: 'No URL returned',
          });
        }
      } else {
        job.results.push({
          filename: file.name,
          status: 'failed',
          error: `HTTP ${response.status}`,
        });
      }

      job.processed++;

    } catch (error) {
      job.results.push({
        filename: file.name,
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      job.processed++;
    }
  }

  job.status = 'completed';
}
