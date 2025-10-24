import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { readdir, readFile, writeFile, copyFile } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { session: sessionNumber } = await request.json();

    if (!sessionNumber || (sessionNumber !== 1 && sessionNumber !== 2)) {
      return NextResponse.json({
        error: 'Invalid session number. Must be 1 or 2.'
      }, { status: 400 });
    }

    // Path to Midjourney session folder
    const sessionPath = join(
      process.cwd(),
      'public',
      'assets',
      `midjourney_session_${sessionNumber}`
    );

    // Check if folder exists and read files
    let fileNames: string[];
    try {
      fileNames = await readdir(sessionPath);
    } catch (error) {
      return NextResponse.json({
        error: `Midjourney session ${sessionNumber} folder not found. Please ensure it's in public/assets/`,
        path: sessionPath
      }, { status: 404 });
    }

    // Filter for image files
    const imageFiles = fileNames.filter(name =>
      /\.(jpg|jpeg|png|webp)$/i.test(name)
    );

    if (imageFiles.length === 0) {
      return NextResponse.json({
        error: 'No image files found in session folder'
      }, { status: 404 });
    }

    const imported: any[] = [];

    // Copy files to uploads folder and create database records
    for (const fileName of imageFiles) {
      try {
        const sourcePath = join(sessionPath, fileName);
        const destFileName = `midjourney-s${sessionNumber}-${Date.now()}-${fileName}`;
        const destPath = join(process.cwd(), 'public', 'uploads', destFileName);

        // Copy file
        await copyFile(sourcePath, destPath);

        imported.push({
          originalName: fileName,
          newName: destFileName,
          url: `/uploads/${destFileName}`,
          session: sessionNumber,
          status: 'imported',
        });

      } catch (error) {
        console.error(`Failed to import ${fileName}:`, error);
        imported.push({
          originalName: fileName,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return NextResponse.json({
      success: true,
      session: sessionNumber,
      total: imageFiles.length,
      imported: imported.filter(item => item.status === 'imported'),
      failed: imported.filter(item => item.status === 'failed'),
    });

  } catch (error) {
    console.error('Midjourney import error:', error);
    return NextResponse.json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
