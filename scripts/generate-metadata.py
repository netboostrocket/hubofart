#!/usr/bin/env python3
"""
AI Metadata Generation Script for Artwork

Uses OpenAI Vision API to analyze artwork and generate:
- Unique artistic titles (2-4 words)
- Gallery-quality descriptions (150-200 words)
- Collection classifications
- Dominant colors
- Orientation detection

Usage:
    export OPENAI_API_KEY="your-api-key-here"
    python3 scripts/generate-metadata.py [--limit N] [--resume]

Options:
    --limit N     Only process first N images (for testing)
    --resume      Skip images that already have metadata
"""

import os
import sys
import json
import csv
import base64
import argparse
from pathlib import Path
from PIL import Image

# Check for OpenAI
try:
    import openai
    from openai import OpenAI
except ImportError:
    print("❌ Error: OpenAI library not installed")
    print("   Install with: pip install openai")
    sys.exit(1)

# Configuration
PROJECT_ROOT = Path(__file__).parent.parent
INVENTORY_CSV = PROJECT_ROOT / "scripts/artwork-inventory.csv"
METADATA_DIR = PROJECT_ROOT / "scripts/artwork-metadata"
COLLECTIONS = [
    "Neo-Renaissance",
    "Urban Expressionism",
    "Abstract Modernism",
    "African Minimalist",
    "Equestrian Elegance"
]

# Create metadata directory
METADATA_DIR.mkdir(parents=True, exist_ok=True)

# OpenAI client
client = None

# AI Prompts
TITLE_PROMPT = """Analyze this artwork carefully. Generate a sophisticated, evocative 2-4 word title that captures the essence of the piece.

The title should:
- Be poetic and memorable
- Reflect the mood, style, or composition
- Sound gallery-appropriate
- Be unique and creative

Return ONLY the title, nothing else."""

DESCRIPTION_PROMPT = """Write a compelling 150-200 word gallery description for this artwork.

Include:
1. A vivid description of the visual elements
2. The emotional impact and mood
3. Artistic style and technique
4. Suggested room placement or use case
5. End with: "Created by the HubOfArt Collective"

Write in a sophisticated, engaging tone suitable for an art gallery. Be specific about colors, composition, and feelings evoked."""

COLLECTION_PROMPT = f"""Classify this artwork into ONE of these collections:

{chr(10).join(f'- {c}' for c in COLLECTIONS)}

Consider:
- Neo-Renaissance: Classical, figurative, portraits, Renaissance-inspired
- Urban Expressionism: Bold, urban themes, street art influence, contemporary
- Abstract Modernism: Abstract, geometric, modern, non-representational
- African Minimalist: African themes, minimalist style, cultural elements, simple forms
- Equestrian Elegance: Horses, equestrian themes, elegant, graceful animals

Return ONLY the collection name, nothing else."""

def encode_image_to_base64(image_path):
    """Encode image to base64 for OpenAI API"""
    try:
        with open(image_path, "rb") as image_file:
            return base64.b64encode(image_file.read()).decode('utf-8')
    except Exception as e:
        print(f"Error encoding image {image_path}: {e}")
        return None

def get_image_orientation(image_path):
    """Determine image orientation"""
    try:
        img = Image.open(image_path)
        width, height = img.size

        ratio = width / height

        if 0.95 <= ratio <= 1.05:
            return "square"
        elif ratio < 0.95:
            return "portrait"
        else:
            return "landscape"
    except Exception as e:
        print(f"Error getting orientation for {image_path}: {e}")
        return "unknown"

def extract_dominant_colors(image_path, num_colors=5):
    """Extract dominant colors from image"""
    try:
        img = Image.open(image_path)
        img = img.resize((150, 150))  # Resize for faster processing
        img = img.convert('RGB')

        # Get colors
        pixels = img.getdata()
        color_counts = {}

        for pixel in pixels:
            if pixel in color_counts:
                color_counts[pixel] += 1
            else:
                color_counts[pixel] = 1

        # Sort by frequency
        sorted_colors = sorted(color_counts.items(), key=lambda x: x[1], reverse=True)

        # Get top colors
        dominant_colors = []
        for color, count in sorted_colors[:num_colors]:
            # Convert to hex
            hex_color = '#{:02x}{:02x}{:02x}'.format(color[0], color[1], color[2])
            dominant_colors.append(hex_color)

        return dominant_colors

    except Exception as e:
        print(f"Error extracting colors from {image_path}: {e}")
        return []

def call_openai_vision(image_path, prompt, max_tokens=300):
    """Call OpenAI Vision API to analyze image"""
    try:
        base64_image = encode_image_to_base64(image_path)
        if not base64_image:
            return None

        response = client.chat.completions.create(
            model="gpt-4-vision-preview",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/png;base64,{base64_image}"
                            }
                        }
                    ]
                }
            ],
            max_tokens=max_tokens
        )

        return response.choices[0].message.content.strip()

    except Exception as e:
        print(f"  ❌ OpenAI API error: {e}")
        return None

def generate_metadata_for_image(image_info, resume=False):
    """Generate complete metadata for a single image"""
    filename = image_info['filename']
    image_path = PROJECT_ROOT / image_info['output_path']

    # Check if metadata already exists (for resume functionality)
    metadata_file = METADATA_DIR / f"{Path(filename).stem}.json"
    if resume and metadata_file.exists():
        print(f"  ⏭ Skipping {filename} (metadata exists)")
        with open(metadata_file, 'r') as f:
            return json.load(f)

    print(f"  🎨 Processing: {filename}")

    metadata = {
        'filename': filename,
        'original_name': image_info['original_name'],
        'source_directory': image_info['source_directory'],
        'output_path': image_info['output_path']
    }

    # Get orientation and colors (fast, local operations)
    metadata['orientation'] = get_image_orientation(image_path)
    metadata['dominant_colors'] = extract_dominant_colors(image_path)

    # Generate title (AI)
    print(f"     Generating title...")
    title = call_openai_vision(image_path, TITLE_PROMPT, max_tokens=50)
    if title:
        metadata['title'] = title.strip('"').strip()
    else:
        metadata['title'] = f"Untitled {filename[:30]}"

    # Generate description (AI)
    print(f"     Generating description...")
    description = call_openai_vision(image_path, DESCRIPTION_PROMPT, max_tokens=300)
    if description:
        metadata['description'] = description
    else:
        metadata['description'] = "A captivating work of art. Created by the HubOfArt Collective."

    # Classify collection (AI)
    print(f"     Classifying collection...")
    collection = call_openai_vision(image_path, COLLECTION_PROMPT, max_tokens=50)
    if collection and collection in COLLECTIONS:
        metadata['collection'] = collection
    else:
        # Default fallback
        metadata['collection'] = "Abstract Modernism"

    # Save metadata
    with open(metadata_file, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2, ensure_ascii=False)

    print(f"     ✅ Complete: '{metadata['title']}'")

    return metadata

def load_inventory():
    """Load artwork inventory from CSV"""
    artworks = []
    try:
        with open(INVENTORY_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                artworks.append(row)
        return artworks
    except Exception as e:
        print(f"❌ Error loading inventory: {e}")
        sys.exit(1)

def main():
    global client

    parser = argparse.ArgumentParser(description='Generate AI metadata for artwork')
    parser.add_argument('--limit', type=int, help='Limit number of images to process')
    parser.add_argument('--resume', action='store_true', help='Skip images with existing metadata')
    args = parser.parse_args()

    print(f"🤖 AI Metadata Generation")
    print(f"=" * 70)

    # Check for OpenAI API key
    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        print(f"❌ Error: OPENAI_API_KEY environment variable not set")
        print(f"   Set it with: export OPENAI_API_KEY='your-key-here'")
        sys.exit(1)

    # Initialize OpenAI client
    try:
        client = OpenAI(api_key=api_key)
        print(f"✅ OpenAI API connected")
    except Exception as e:
        print(f"❌ Error initializing OpenAI client: {e}")
        sys.exit(1)

    # Load inventory
    artworks = load_inventory()
    total_count = len(artworks)

    if args.limit:
        artworks = artworks[:args.limit]
        print(f"📋 Processing {len(artworks)} of {total_count} artworks (limit applied)")
    else:
        print(f"📋 Processing all {total_count} artworks")

    if args.resume:
        print(f"♻️  Resume mode: Skipping existing metadata")

    print(f"")

    # Process each artwork
    processed = 0
    skipped = 0
    errors = 0

    for idx, artwork in enumerate(artworks, 1):
        try:
            print(f"\n[{idx}/{len(artworks)}]")
            metadata = generate_metadata_for_image(artwork, resume=args.resume)

            if metadata:
                processed += 1
            else:
                skipped += 1

        except KeyboardInterrupt:
            print(f"\n\n⚠️  Processing interrupted by user")
            print(f"   Processed: {processed}, Skipped: {skipped}, Errors: {errors}")
            print(f"   Use --resume flag to continue from where you left off")
            sys.exit(1)

        except Exception as e:
            print(f"  ❌ Error processing {artwork['filename']}: {e}")
            errors += 1

    # Summary
    print(f"\n")
    print(f"=" * 70)
    print(f"📊 Processing Complete")
    print(f"=" * 70)
    print(f"✅ Processed:  {processed:>5}")
    print(f"⏭  Skipped:    {skipped:>5}")
    print(f"❌ Errors:     {errors:>5}")
    print(f"{'─' * 70}")
    print(f"📁 Total:      {len(artworks):>5}")
    print(f"")
    print(f"📁 Metadata saved to: {METADATA_DIR.relative_to(PROJECT_ROOT)}")
    print(f"")
    print(f"✨ Next steps:")
    print(f"   1. Review metadata JSON files")
    print(f"   2. Optimize and upload to S3: python3 scripts/upload-to-s3.py")
    print(f"   3. Import to database: python3 scripts/import-to-database.py")

if __name__ == "__main__":
    main()
