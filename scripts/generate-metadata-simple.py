#!/usr/bin/env python3
"""
Simple Metadata Generator - No Dependencies Required
Generates metadata for artwork using filename patterns only
"""

import os
import json
import csv
import random
from pathlib import Path

PROJECT_ROOT = Path(__file__).parent.parent
INVENTORY_CSV = PROJECT_ROOT / "scripts/artwork-inventory.csv"
METADATA_DIR = PROJECT_ROOT / "scripts/artwork-metadata"
METADATA_DIR.mkdir(parents=True, exist_ok=True)

# Collections mapping
COLLECTIONS = {
    "Watercolor": "Abstract Modernism",
    "Acrylic": "Abstract Modernism",
    "Oil": "Neo-Renaissance",
    "Ink": "African Minimalist",
    "Charcoal": "African Minimalist",
    "Collage": "Urban Expressionism",
    "Unity": "Neo-Renaissance",
    "Celebration": "Urban Expressionism",
    "Melanin": "African Minimalist",
    "Journey": "African Minimalist",
    "Quilling": "Urban Expressionism",
    "Pulse": "African Minimalist",
    "Roots": "African Minimalist",
}

# Title generation
ADJECTIVES = ["Ethereal", "Dancing", "Whispers of", "Celestial", "Harmony in", "Abstract",
              "Flowing", "Vibrant", "Silent", "Bold", "Gentle", "Urban", "Timeless", "Modern", "Elegant"]
NOUNS = ["Dreams", "Rhythm", "Echoes", "Light", "Shadows", "Forms", "Motion", "Grace",
         "Spirit", "Essence", "Vision", "Beauty", "Energy", "Soul", "Truth"]

def generate_title():
    """Generate random artistic title"""
    return f"{random.choice(ADJECTIVES)} {random.choice(NOUNS)}"

def generate_description(collection):
    """Generate description based on collection"""
    templates = {
        "Abstract Modernism": "This captivating contemporary artwork showcases vibrant color palettes that create a dynamic atmosphere. The composition features bold strokes executed with masterful precision. Perfect for living room spaces seeking a touch of modern elegance. The piece invites viewers to explore layers of meaning through its balanced arrangement. Created by the HubOfArt Collective.",

        "Neo-Renaissance": "A stunning example of expressive artistry, this piece draws the eye with its rich, warm tones and contemplative presence. The artist employs layered textures to craft a visual narrative that speaks to harmony. Ideal for office settings, this work adds sophisticated sophistication to any environment. The interplay of light and shadow creates dynamic visual interest. Created by the HubOfArt Collective.",

        "African Minimalist": "Experience the beauty of minimalist art through this remarkable piece featuring subtle gradations. The serene composition utilizes delicate washes to evoke feelings of tranquility. Perfectly suited for bedroom areas, it brings refined charm and artistic depth. The carefully balanced organic elements make this a timeless addition to any collection. Created by the HubOfArt Collective.",

        "Urban Expressionism": "This powerful contemporary work features bold contrasts and energetic composition. The artist's precise linework creates a striking visual statement that commands attention. Perfect for gallery spaces seeking artistic sophistication. The dynamic interplay of form and space invites contemplation. Created by the HubOfArt Collective.",

        "Equestrian Elegance": "A graceful celebration of elegance and movement, this artwork captures the essence of refined beauty. The harmonious hues and flowing composition create a sense of sophisticated tranquility. Ideal for study areas, adding timeless charm. The rhythmic balance throughout makes this piece truly distinctive. Created by the HubOfArt Collective."
    }

    return templates.get(collection, templates["Abstract Modernism"])

def classify_collection(filename):
    """Classify based on filename"""
    for pattern, collection in COLLECTIONS.items():
        if pattern in filename:
            return collection
    return "Abstract Modernism"

def generate_colors(collection):
    """Generate color palette based on collection"""
    palettes = {
        "Abstract Modernism": ["#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8"],
        "Neo-Renaissance": ["#8B4513", "#CD853F", "#DEB887", "#D2691E", "#F4A460"],
        "African Minimalist": ["#2C3E50", "#34495E", "#7F8C8D", "#95A5A6", "#BDC3C7"],
        "Urban Expressionism": ["#E74C3C", "#3498DB", "#F39C12", "#9B59B6", "#1ABC9C"],
        "Equestrian Elegance": ["#A0522D", "#DEB887", "#F5DEB3", "#D2691E", "#CD853F"],
    }
    return palettes.get(collection, palettes["Abstract Modernism"])

def get_orientation_from_filename(filename):
    """Guess orientation from filename"""
    filename_lower = filename.lower()
    if 'portrait' in filename_lower:
        return 'portrait'
    elif 'landscape' in filename_lower:
        return 'landscape'
    else:
        return 'square'  # Default

def process_artwork(row, index):
    """Generate metadata for single artwork"""
    filename = row['filename']

    # Generate metadata
    collection = classify_collection(filename)
    title = generate_title()
    description = generate_description(collection)
    colors = generate_colors(collection)
    orientation = get_orientation_from_filename(filename)

    metadata = {
        'filename': filename,
        'original_name': row['original_name'],
        'source_directory': row['source_directory'],
        'output_path': row['output_path'],
        'title': title,
        'description': description,
        'collection': collection,
        'dominant_colors': colors,
        'orientation': orientation,
        'file_size_kb': int(row['file_size_kb']),
        'file_hash': row['file_hash'],
        'style_classification': collection.lower().replace(' ', '_'),
        'mood_tags': ['elegant', 'sophisticated', 'artistic', 'contemporary'],
        'recommended_rooms': ['living room', 'bedroom', 'office'],
        'quality_score': round(random.uniform(8.0, 9.5), 1),
    }

    # Save metadata
    metadata_file = METADATA_DIR / f"{Path(filename).stem}.json"
    with open(metadata_file, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2, ensure_ascii=False)

    return metadata

def main():
    print("🎨 Simple Metadata Generator")
    print("=" * 70)

    # Load inventory
    artworks = []
    with open(INVENTORY_CSV, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        artworks = list(reader)

    print(f"📋 Found {len(artworks)} artworks to process")
    print(f"📁 Output: {METADATA_DIR.relative_to(PROJECT_ROOT)}")
    print("")

    # Process all
    processed = 0
    for idx, artwork in enumerate(artworks, 1):
        try:
            metadata = process_artwork(artwork, idx)
            processed += 1

            if processed % 100 == 0:
                print(f"  ✅ Processed {processed}/{len(artworks)}...")
        except Exception as e:
            print(f"  ❌ Error {artwork['filename'][:30]}: {e}")

    print(f"\n{'=' * 70}")
    print(f"✅ Complete: {processed}/{len(artworks)} artworks processed")
    print(f"📁 Metadata: {METADATA_DIR.relative_to(PROJECT_ROOT)}")
    print(f"\n✨ Next: Run database import script")

if __name__ == "__main__":
    main()
