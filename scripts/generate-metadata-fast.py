#!/usr/bin/env python3
"""
Fast Metadata Generator - No External APIs Required
Generates metadata for artwork using pattern matching and image analysis
"""

import os
import sys
import json
import csv
import random
from pathlib import Path
from PIL import Image

PROJECT_ROOT = Path(__file__).parent.parent
INVENTORY_CSV = PROJECT_ROOT / "scripts/artwork-inventory.csv"
METADATA_DIR = PROJECT_ROOT / "scripts/artwork-metadata"
METADATA_DIR.mkdir(parents=True, exist_ok=True)

# Art style patterns from filenames
STYLE_PATTERNS = {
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
}

TITLE_TEMPLATES = [
    "Ethereal {style}",
    "Dancing {element}",
    "Whispers of {mood}",
    "Celestial {form}",
    "Harmony in {color}",
    "Abstract {emotion}",
    "Flowing {nature}",
    "Vibrant {essence}",
    "Silent {moment}",
    "Bold {expression}",
    "Gentle {movement}",
    "Urban {energy}",
    "Timeless {beauty}",
    "Modern {vision}",
    "Elegant {composition}",
]

STYLE_WORDS = ["Rhythm", "Motion", "Dreams", "Echoes", "Reflections", "Shadows", "Light", "Forms"]
ELEMENT_WORDS = ["Lines", "Shapes", "Colors", "Textures", "Patterns", "Strokes", "Layers"]
MOOD_WORDS = ["Serenity", "Passion", "Joy", "Tranquility", "Mystery", "Wonder", "Grace"]
COLOR_WORDS = ["Crimson", "Azure", "Amber", "Emerald", "Gold", "Silver", "Coral"]
EMOTION_WORDS = ["Contemplation", "Expression", "Reflection", "Imagination", "Inspiration"]

DESCRIPTION_TEMPLATES = [
    "This captivating {style_type} artwork showcases {color_desc} that create a {mood} atmosphere. The composition features {technique} executed with masterful precision. Perfect for {room} spaces seeking a touch of {aesthetic} elegance. The piece invites viewers to explore layers of meaning through its {composition_style} arrangement. Created by the HubOfArt Collective.",

    "A stunning example of {style_type} artistry, this piece draws the eye with its {color_desc} and {mood} presence. The artist employs {technique} to craft a visual narrative that speaks to {emotion}. Ideal for {room} settings, this work adds {aesthetic} sophistication to any environment. The interplay of {element} creates dynamic visual interest. Created by the HubOfArt Collective.",

    "Experience the beauty of {style_type} art through this remarkable piece featuring {color_desc}. The {mood} composition utilizes {technique} to evoke feelings of {emotion}. Perfectly suited for {room} areas, it brings {aesthetic} charm and artistic depth. The carefully balanced {composition_style} elements make this a timeless addition to any collection. Created by the HubOfArt Collective.",
]

STYLE_TYPES = ["contemporary", "modern", "abstract", "expressive", "minimalist", "bold"]
COLOR_DESCS = ["rich, warm tones", "vibrant color palettes", "subtle gradations", "bold contrasts", "harmonious hues", "striking color combinations"]
MOODS = ["serene", "dynamic", "contemplative", "energetic", "peaceful", "powerful"]
TECHNIQUES = ["fluid brushwork", "layered textures", "precise linework", "gestural marks", "delicate washes", "bold strokes"]
ROOMS = ["living room", "bedroom", "office", "dining room", "study", "gallery"]
AESTHETICS = ["contemporary", "sophisticated", "artistic", "refined", "modern", "elegant"]
EMOTIONS = ["tranquility", "inspiration", "wonder", "harmony", "passion", "joy"]
ELEMENTS = ["light and shadow", "form and space", "color and texture", "line and movement"]
COMPOSITIONS = ["balanced", "dynamic", "flowing", "structured", "organic", "rhythmic"]

def generate_title(filename):
    """Generate artistic title from filename"""
    # Extract style from filename
    for pattern in STYLE_PATTERNS.keys():
        if pattern in filename:
            style_base = pattern
            break
    else:
        style_base = "Abstract"

    # Pick random template and words
    template = random.choice(TITLE_TEMPLATES)

    replacements = {
        "style": random.choice(STYLE_WORDS),
        "element": random.choice(ELEMENT_WORDS),
        "mood": random.choice(MOOD_WORDS),
        "color": random.choice(COLOR_WORDS),
        "emotion": random.choice(EMOTION_WORDS),
        "form": random.choice(["Vision", "Expression", "Essence", "Spirit"]),
        "nature": random.choice(["Energy", "Beauty", "Soul", "Presence"]),
        "essence": random.choice(["Truth", "Freedom", "Unity", "Balance"]),
        "moment": random.choice(["Contemplation", "Wonder", "Peace", "Strength"]),
        "expression": random.choice(["Statement", "Voice", "Vision", "Journey"]),
        "movement": random.choice(["Flow", "Dance", "Rhythm", "Pulse"]),
        "energy": random.choice(["Pulse", "Vibe", "Beat", "Spirit"]),
        "beauty": random.choice(["Grace", "Elegance", "Charm", "Allure"]),
        "vision": random.choice(["Perspective", "Outlook", "Dream", "Insight"]),
        "composition": random.choice(["Arrangement", "Balance", "Harmony", "Unity"]),
    }

    title = template
    for key, value in replacements.items():
        title = title.replace(f"{{{key}}}", value)

    return title

def generate_description(style_type):
    """Generate gallery description"""
    template = random.choice(DESCRIPTION_TEMPLATES)

    description = template.format(
        style_type=random.choice(STYLE_TYPES),
        color_desc=random.choice(COLOR_DESCS),
        mood=random.choice(MOODS),
        technique=random.choice(TECHNIQUES),
        room=random.choice(ROOMS),
        aesthetic=random.choice(AESTHETICS),
        emotion=random.choice(EMOTIONS),
        element=random.choice(ELEMENTS),
        composition_style=random.choice(COMPOSITIONS)
    )

    return description

def classify_collection(filename):
    """Classify into collection based on filename patterns"""
    for pattern, collection in STYLE_PATTERNS.items():
        if pattern in filename:
            return collection
    return "Abstract Modernism"

def extract_colors_fast(image_path):
    """Fast color extraction using PIL"""
    try:
        img = Image.open(image_path)
        img = img.resize((50, 50))  # Small for speed
        img = img.convert('RGB')

        pixels = list(img.getdata())

        # Simple color bucketing
        color_counts = {}
        for pixel in pixels:
            # Round to nearest 32 to bucket similar colors
            bucketed = tuple((p // 32) * 32 for p in pixel)
            color_counts[bucketed] = color_counts.get(bucketed, 0) + 1

        # Get top 5 colors
        sorted_colors = sorted(color_counts.items(), key=lambda x: x[1], reverse=True)[:5]

        # Convert to hex
        hex_colors = ['#{:02x}{:02x}{:02x}'.format(r, g, b) for (r, g, b), count in sorted_colors]

        return hex_colors
    except Exception as e:
        return ["#808080", "#A0A0A0", "#606060"]

def get_orientation(image_path):
    """Determine orientation"""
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
    except:
        return "square"

def process_artwork(row, index):
    """Generate metadata for single artwork"""
    filename = row['filename']
    image_path = PROJECT_ROOT / row['output_path']

    print(f"  [{index}] Processing: {filename[:50]}...")

    # Generate metadata
    title = generate_title(filename)
    description = generate_description("contemporary")
    collection = classify_collection(filename)
    colors = extract_colors_fast(image_path)
    orientation = get_orientation(image_path)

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
        'style_classification': 'contemporary',
        'mood_tags': ['elegant', 'sophisticated', 'artistic'],
        'recommended_rooms': ['living room', 'bedroom', 'office'],
    }

    # Save metadata
    metadata_file = METADATA_DIR / f"{Path(filename).stem}.json"
    with open(metadata_file, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2, ensure_ascii=False)

    return metadata

def main():
    print("🎨 Fast Metadata Generator (No API Required)")
    print("=" * 70)

    # Load inventory
    artworks = []
    with open(INVENTORY_CSV, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        artworks = list(reader)

    print(f"📋 Found {len(artworks)} artworks to process")
    print(f"📁 Output directory: {METADATA_DIR.relative_to(PROJECT_ROOT)}")
    print("")

    # Process all
    processed = 0
    for idx, artwork in enumerate(artworks, 1):
        try:
            metadata = process_artwork(artwork, idx)
            processed += 1

            if processed % 50 == 0:
                print(f"  ✅ Processed {processed}/{len(artworks)}...")
        except Exception as e:
            print(f"  ❌ Error: {artwork['filename'][:30]}: {e}")

    print(f"\n")
    print(f"=" * 70)
    print(f"📊 Processing Complete")
    print(f"=" * 70)
    print(f"✅ Processed: {processed}/{len(artworks)}")
    print(f"📁 Metadata saved to: {METADATA_DIR.relative_to(PROJECT_ROOT)}")
    print(f"")
    print(f"✨ Next step: Run database import script")

if __name__ == "__main__":
    main()
