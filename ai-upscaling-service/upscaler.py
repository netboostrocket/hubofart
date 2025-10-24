import os
import cv2
import numpy as np
from PIL import Image
from pathlib import Path
from typing import Optional, Tuple
import torch

try:
    from basicsr.archs.rrdbnet_arch import RRDBNet
    from realesrgan import RealESRGANer
    from realesrgan.archs.srvgg_arch import SRVGGNetCompact
except ImportError:
    print("Warning: Real-ESRGAN not installed. Install with: pip install realesrgan")


class RealESRGANUpscaler:
    """Real-ESRGAN based image upscaler"""

    def __init__(self, model_name: str = "RealESRGAN_x4plus", device: str = None):
        """
        Initialize the upscaler

        Args:
            model_name: Model to use (RealESRGAN_x4plus, RealESRGAN_x2plus, etc.)
            device: Device to use (cuda or cpu). Auto-detects if None.
        """
        self.model_name = model_name
        self.device = device or ('cuda' if torch.cuda.is_available() else 'cpu')
        self.upsampler = None
        self.model_path = Path("models")
        self.model_path.mkdir(exist_ok=True)

        # Initialize the model
        self._load_model()

    def _load_model(self):
        """Load the Real-ESRGAN model"""
        try:
            # Determine which model to use
            if self.model_name == 'RealESRGAN_x4plus':
                model = RRDBNet(num_in_ch=3, num_out_ch=3, num_feat=64, num_block=23, num_grow_ch=32, scale=4)
                netscale = 4
                model_path = self.model_path / 'RealESRGAN_x4plus.pth'
            elif self.model_name == 'RealESRGAN_x2plus':
                model = RRDBNet(num_in_ch=3, num_out_ch=3, num_feat=64, num_block=23, num_grow_ch=32, scale=2)
                netscale = 2
                model_path = self.model_path / 'RealESRGAN_x2plus.pth'
            elif self.model_name == 'RealESRGANv2-animevideo-xsx4':
                model = SRVGGNetCompact(num_in_ch=3, num_out_ch=3, num_feat=64, num_conv=32, upscale=4, act_type='prelu')
                netscale = 4
                model_path = self.model_path / 'realesr-animevideov3.pth'
            else:
                # Default to x4plus
                model = RRDBNet(num_in_ch=3, num_out_ch=3, num_feat=64, num_block=23, num_grow_ch=32, scale=4)
                netscale = 4
                model_path = self.model_path / 'RealESRGAN_x4plus.pth'

            # Download model if not exists
            if not model_path.exists():
                print(f"Downloading model {self.model_name}...")
                self._download_model(model_path)

            # Initialize upsampler
            self.upsampler = RealESRGANer(
                scale=netscale,
                model_path=str(model_path),
                model=model,
                tile=400,  # Tile size for processing large images
                tile_pad=10,
                pre_pad=0,
                half=True if self.device == 'cuda' else False,
                device=self.device
            )

            print(f"Real-ESRGAN model loaded successfully on {self.device}")

        except Exception as e:
            print(f"Error loading model: {e}")
            self.upsampler = None

    def _download_model(self, model_path: Path):
        """Download the model weights"""
        import requests

        model_urls = {
            'RealESRGAN_x4plus.pth': 'https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth',
            'RealESRGAN_x2plus.pth': 'https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.1/RealESRGAN_x2plus.pth',
            'realesr-animevideov3.pth': 'https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-animevideov3.pth',
        }

        model_file = model_path.name
        if model_file not in model_urls:
            raise ValueError(f"Unknown model: {model_file}")

        url = model_urls[model_file]
        print(f"Downloading from {url}...")

        response = requests.get(url, stream=True)
        response.raise_for_status()

        total_size = int(response.headers.get('content-length', 0))
        block_size = 8192

        with open(model_path, 'wb') as f:
            downloaded = 0
            for chunk in response.iter_content(block_size):
                f.write(chunk)
                downloaded += len(chunk)
                if total_size > 0:
                    percent = (downloaded / total_size) * 100
                    print(f"\rProgress: {percent:.1f}%", end='')

        print("\nModel downloaded successfully!")

    def is_ready(self) -> bool:
        """Check if the upscaler is ready"""
        return self.upsampler is not None

    def upscale(self, image_path: str, output_path: str, scale: int = 4) -> str:
        """
        Upscale an image

        Args:
            image_path: Path to input image
            output_path: Path to save output image
            scale: Upscaling factor (2 or 4)

        Returns:
            Path to upscaled image
        """
        if not self.is_ready():
            raise RuntimeError("Upscaler not initialized")

        # Read image
        img = cv2.imread(image_path, cv2.IMREAD_UNCHANGED)
        if img is None:
            raise ValueError(f"Failed to read image: {image_path}")

        # Upscale
        try:
            output, _ = self.upsampler.enhance(img, outscale=scale)

            # Save output
            cv2.imwrite(output_path, output)
            print(f"Upscaled image saved to: {output_path}")

            return output_path

        except Exception as e:
            raise RuntimeError(f"Upscaling failed: {str(e)}")

    def upscale_with_variants(
        self,
        image_path: str,
        output_dir: str,
        scale: int = 4
    ) -> dict:
        """
        Upscale image and generate portrait, landscape, and square variants

        Args:
            image_path: Path to input image
            output_dir: Directory to save outputs
            scale: Upscaling factor

        Returns:
            Dictionary with paths to generated variants
        """
        output_dir = Path(output_dir)
        output_dir.mkdir(parents=True, exist_ok=True)

        # Upscale original
        upscaled_path = output_dir / "upscaled_original.png"
        self.upscale(image_path, str(upscaled_path), scale)

        # Load upscaled image
        img = Image.open(upscaled_path)
        width, height = img.size

        variants = {
            "original": str(upscaled_path),
            "portrait": None,
            "landscape": None,
            "square": None
        }

        # Generate portrait variant (optimized for 2:3 or 3:4 ratio)
        if width < height:
            # Already portrait-ish
            portrait_img = img
        else:
            # Crop to portrait
            target_ratio = 2 / 3  # 2:3 ratio
            target_width = int(height * target_ratio)
            left = (width - target_width) // 2
            portrait_img = img.crop((left, 0, left + target_width, height))

        portrait_path = output_dir / "portrait.png"
        portrait_img.save(portrait_path, quality=95)
        variants["portrait"] = str(portrait_path)

        # Generate landscape variant (optimized for 3:2 or 4:3 ratio)
        if width > height:
            # Already landscape-ish
            landscape_img = img
        else:
            # Crop to landscape
            target_ratio = 3 / 2  # 3:2 ratio
            target_height = int(width / target_ratio)
            top = (height - target_height) // 2
            landscape_img = img.crop((0, top, width, top + target_height))

        landscape_path = output_dir / "landscape.png"
        landscape_img.save(landscape_path, quality=95)
        variants["landscape"] = str(landscape_path)

        # Generate square variant (1:1 ratio)
        min_dimension = min(width, height)
        left = (width - min_dimension) // 2
        top = (height - min_dimension) // 2
        square_img = img.crop((left, top, left + min_dimension, top + min_dimension))

        square_path = output_dir / "square.png"
        square_img.save(square_path, quality=95)
        variants["square"] = str(square_path)

        return variants

    def get_print_dimensions(self, image_path: str, dpi: int = 300) -> Tuple[float, float]:
        """
        Calculate print dimensions in inches for a given DPI

        Args:
            image_path: Path to image
            dpi: Dots per inch for printing (default 300)

        Returns:
            Tuple of (width_inches, height_inches)
        """
        img = Image.open(image_path)
        width_px, height_px = img.size

        width_inches = width_px / dpi
        height_inches = height_px / dpi

        return (width_inches, height_inches)
