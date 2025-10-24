#!/usr/bin/env python3
"""
Simplified Midjourney Artwork Processing Script

Scans midjourney directories, filters duplicates, and organizes artwork.
Uses only Python standard library - no external dependencies required.

Usage:
    python3 scripts/process-artwork-simple.py
"""

import os
import hashlib
import shutil
import csv
import sys
from pathlib import Path

# Configuration
PROJECT_ROOT = Path(__file__).parent.parent
SOURCE_DIRS = [
    PROJECT_ROOT / "midjourney_session_1",
    PROJECT_ROOT / "midjourney_session_2"
]
OUTPUT_DIR = PROJECT_ROOT / "website/assets/artwork/originals"
INVENTORY_CSV = PROJECT_ROOT / "scripts/artwork-inventory.csv"
MIN_FILE_SIZE = 100 * 1024  # Skip files smaller than 100KB (likely thumbnails)

# Create output directory
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Track processed images
file_hashes = {}
duplicate_count = 0
valid_count = 0
skipped_count = 0

def calculate_file_hash(filepath):
    """Calculate MD5 hash of file contents"""
    hasher = hashlib.md5()
    try:
        with open(filepath, 'rb') as f:
            for chunk in iter(lambda: f.read(8192), b''):
                hasher.update(chunk)
        return hasher.hexdigest()
    except Exception as e:
        print(f"Error hashing {filepath}: {e}")
        return None

def get_file_size(filepath):
    """Get file size in KB"""
    try:
        return filepath.stat().st_size // 1024
    except Exception as e:
        print(f"Error getting size for {filepath}: {e}")
        return 0

def process_images():
    """Process all images from source directories"""
    global duplicate_count, valid_count, skipped_count

    inventory_data = []

    print(f"🎨 Midjourney Artwork Processing (Simplified)")
    print(f"=" * 70)
    print(f"Source directories: {len(SOURCE_DIRS)}")
    print(f"Output directory: {OUTPUT_DIR}")
    print(f"")

    total_files = 0

    # Process each source directory
    for source_dir in SOURCE_DIRS:
        if not source_dir.exists():
            print(f"❌ Directory not found: {source_dir}")
            continue

        print(f"📂 Processing {source_dir.name}...")
        png_files = list(source_dir.glob("*.png"))
        total_files += len(png_files)
        print(f"   Found {len(png_files)} PNG files")

        for idx, image_path in enumerate(png_files, 1):
            filename = image_path.name

            # Check file size (skip tiny files)
            file_size_kb = get_file_size(image_path)
            if file_size_kb < (MIN_FILE_SIZE // 1024):
                print(f"  ⏭ Skipping {filename} (too small: {file_size_kb}KB)")
                skipped_count += 1
                continue

            # Calculate file hash for duplicate detection
            file_hash = calculate_file_hash(image_path)

            if not file_hash:
                skipped_count += 1
                continue

            # Check if duplicate
            if file_hash in file_hashes:
                original = file_hashes[file_hash]
                print(f"  🔄 Duplicate: {filename} (matches {original['original_name']})")
                duplicate_count += 1
                continue

            # Valid image - copy to output directory
            # Create unique filename with session prefix
            output_filename = f"{source_dir.name}_{filename}"
            output_path = OUTPUT_DIR / output_filename

            try:
                shutil.copy2(image_path, output_path)
                valid_count += 1

                # Store hash
                file_hashes[file_hash] = {
                    'original_name': filename,
                    'output_name': output_filename
                }

                # Add to inventory
                inventory_data.append({
                    'filename': output_filename,
                    'original_name': filename,
                    'source_directory': source_dir.name,
                    'file_size_kb': file_size_kb,
                    'file_hash': file_hash,
                    'output_path': str(output_path.relative_to(PROJECT_ROOT))
                })

                # Progress indicator
                if valid_count % 50 == 0:
                    print(f"  ✅ Processed {valid_count} valid images... ({idx}/{len(png_files)} in current dir)")

            except Exception as e:
                print(f"  ❌ Error copying {filename}: {e}")
                skipped_count += 1

    # Save inventory CSV
    if inventory_data:
        with open(INVENTORY_CSV, 'w', newline='', encoding='utf-8') as csvfile:
            fieldnames = ['filename', 'original_name', 'source_directory',
                         'file_size_kb', 'file_hash', 'output_path']
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(inventory_data)

        print(f"\n📋 Inventory saved to: {INVENTORY_CSV.relative_to(PROJECT_ROOT)}")

    # Print summary
    print(f"")
    print(f"=" * 70)
    print(f"📊 Processing Summary")
    print(f"=" * 70)
    print(f"✅ Valid images copied:     {valid_count:>5}")
    print(f"🔄 Duplicates skipped:      {duplicate_count:>5}")
    print(f"⏭ Other skipped:            {skipped_count:>5}")
    print(f"{'─' * 70}")
    print(f"📁 Total files found:       {total_files:>5}")
    print(f"")
    print(f"📁 Output location: {OUTPUT_DIR.relative_to(PROJECT_ROOT)}")
    print(f"")
    print(f"✨ Next steps:")
    print(f"   1. Review {OUTPUT_DIR.relative_to(PROJECT_ROOT)} for valid artwork")
    print(f"   2. Run AI metadata generation: python3 scripts/generate-metadata.py")
    print(f"   3. Upload to S3: python3 scripts/upload-to-s3.py")
    print(f"   4. Import to database: python3 scripts/import-to-database.py")
    print(f"")

if __name__ == "__main__":
    try:
        process_images()
    except KeyboardInterrupt:
        print(f"\n\n⚠️ Processing interrupted by user")
        print(f"   Partial results saved. Re-run to continue.")
        sys.exit(1)
    except Exception as e:
        print(f"\n\n❌ Unexpected error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
