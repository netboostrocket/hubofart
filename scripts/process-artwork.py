#!/usr/bin/env python3
"""
Midjourney Artwork Processing Script

Scans midjourney_session_1 and midjourney_session_2 directories,
filters out images with signatures and duplicates, and organizes
valid artwork for database import.

Usage:
    python3 scripts/process-artwork.py
"""

import os
import hashlib
import shutil
import csv
from pathlib import Path
from PIL import Image
import imagehash

# Configuration
PROJECT_ROOT = Path(__file__).parent.parent
SOURCE_DIRS = [
    PROJECT_ROOT / "midjourney_session_1",
    PROJECT_ROOT / "midjourney_session_2"
]
OUTPUT_DIR = PROJECT_ROOT / "website/assets/artwork/originals"
INVENTORY_CSV = PROJECT_ROOT / "scripts/artwork-inventory.csv"
MIN_IMAGE_SIZE = 512  # Skip images smaller than 512px
SIGNATURE_CHECK_HEIGHT_RATIO = 0.15  # Check bottom 15% for signatures

# Create output directory
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Track processed images
image_hashes = {}
duplicate_count = 0
signature_count = 0
valid_count = 0
skipped_count = 0

def calculate_file_hash(filepath):
    """Calculate MD5 hash of file contents"""
    hasher = hashlib.md5()
    with open(filepath, 'rb') as f:
        for chunk in iter(lambda: f.read(4096), b''):
            hasher.update(chunk)
    return hasher.hexdigest()

def calculate_image_hash(image_path):
    """Calculate perceptual hash for duplicate detection"""
    try:
        img = Image.open(image_path)
        return str(imagehash.average_hash(img, hash_size=16))
    except Exception as e:
        print(f"Error calculating image hash for {image_path}: {e}")
        return None

def has_signature_watermark(image_path):
    """
    Check if image has a signature or watermark in bottom portion

    Looks for text-like patterns or watermarks in bottom 15% of image
    by checking pixel variance and patterns.
    """
    try:
        img = Image.open(image_path)
        width, height = img.size

        # Check bottom portion for signature patterns
        check_height = int(height * SIGNATURE_CHECK_HEIGHT_RATIO)
        bottom_region = img.crop((0, height - check_height, width, height))

        # Convert to grayscale
        bottom_gray = bottom_region.convert('L')

        # Check for high contrast text-like patterns
        # Signatures typically have sharp edges and high contrast
        pixels = list(bottom_gray.getdata())

        # Calculate variance (signatures tend to have higher variance)
        mean = sum(pixels) / len(pixels)
        variance = sum((p - mean) ** 2 for p in pixels) / len(pixels)

        # Check for text-like patterns (high variance indicates text)
        # This is a simple heuristic - adjust threshold as needed
        if variance > 2000:
            print(f"  ⚠ Possible signature detected in {Path(image_path).name} (variance: {variance:.0f})")
            return True

        return False

    except Exception as e:
        print(f"Error checking signature for {image_path}: {e}")
        return False

def get_image_dimensions(image_path):
    """Get image width and height"""
    try:
        img = Image.open(image_path)
        return img.size
    except Exception as e:
        print(f"Error getting dimensions for {image_path}: {e}")
        return (0, 0)

def process_images():
    """Process all images from source directories"""
    global duplicate_count, signature_count, valid_count, skipped_count

    inventory_data = []
    processed_files = []

    print(f"🎨 Midjourney Artwork Processing")
    print(f"=" * 60)
    print(f"Source directories: {len(SOURCE_DIRS)}")
    print(f"Output directory: {OUTPUT_DIR}")
    print(f"")

    # Process each source directory
    for source_dir in SOURCE_DIRS:
        if not source_dir.exists():
            print(f"❌ Directory not found: {source_dir}")
            continue

        print(f"📂 Processing {source_dir.name}...")
        png_files = list(source_dir.glob("*.png"))
        print(f"   Found {len(png_files)} PNG files")

        for image_path in png_files:
            filename = image_path.name

            # Check minimum size
            width, height = get_image_dimensions(image_path)
            if width < MIN_IMAGE_SIZE or height < MIN_IMAGE_SIZE:
                print(f"  ⏭ Skipping {filename} (too small: {width}x{height})")
                skipped_count += 1
                continue

            # Check for signature/watermark
            if has_signature_watermark(image_path):
                signature_count += 1
                continue

            # Calculate file hash for exact duplicate detection
            file_hash = calculate_file_hash(image_path)

            # Calculate perceptual hash for similar image detection
            perceptual_hash = calculate_image_hash(image_path)

            if not perceptual_hash:
                skipped_count += 1
                continue

            # Check if duplicate
            if perceptual_hash in image_hashes:
                print(f"  🔄 Duplicate found: {filename} (matches {image_hashes[perceptual_hash]['original_name']})")
                duplicate_count += 1
                continue

            # Valid image - copy to output directory
            output_filename = f"{source_dir.name}_{filename}"
            output_path = OUTPUT_DIR / output_filename

            try:
                shutil.copy2(image_path, output_path)
                valid_count += 1

                # Store hash
                image_hashes[perceptual_hash] = {
                    'original_name': filename,
                    'output_name': output_filename,
                    'file_hash': file_hash
                }

                # Add to inventory
                inventory_data.append({
                    'filename': output_filename,
                    'original_name': filename,
                    'source_directory': source_dir.name,
                    'width': width,
                    'height': height,
                    'file_size_kb': image_path.stat().st_size // 1024,
                    'file_hash': file_hash,
                    'perceptual_hash': perceptual_hash,
                    'output_path': str(output_path.relative_to(PROJECT_ROOT))
                })

                if valid_count % 50 == 0:
                    print(f"  ✅ Processed {valid_count} valid images...")

            except Exception as e:
                print(f"  ❌ Error copying {filename}: {e}")
                skipped_count += 1

    # Save inventory CSV
    if inventory_data:
        with open(INVENTORY_CSV, 'w', newline='', encoding='utf-8') as csvfile:
            fieldnames = ['filename', 'original_name', 'source_directory', 'width', 'height',
                         'file_size_kb', 'file_hash', 'perceptual_hash', 'output_path']
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(inventory_data)

        print(f"\n📋 Inventory saved to: {INVENTORY_CSV}")

    # Print summary
    print(f"")
    print(f"=" * 60)
    print(f"📊 Processing Summary")
    print(f"=" * 60)
    print(f"✅ Valid images copied:     {valid_count}")
    print(f"🔄 Duplicates skipped:      {duplicate_count}")
    print(f"⚠️  Signatures detected:     {signature_count}")
    print(f"⏭  Other skipped:           {skipped_count}")
    print(f"📁 Total processed:         {valid_count + duplicate_count + signature_count + skipped_count}")
    print(f"")
    print(f"✨ Next steps:")
    print(f"   1. Review {OUTPUT_DIR} for valid artwork")
    print(f"   2. Run AI metadata generation script")
    print(f"   3. Upload to S3 and import to database")

if __name__ == "__main__":
    # Check for required libraries
    try:
        import imagehash
    except ImportError:
        print("❌ Error: Required library 'imagehash' not found")
        print("   Install with: pip install imagehash pillow")
        exit(1)

    process_images()
