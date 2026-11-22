#!/usr/bin/env python3
"""Make responsive derivatives. Keep original render, plan and PDF files intact."""
import argparse
from pathlib import Path

from PIL import Image, ImageOps


def write_webp(source, destination, width, *, cad=False, quality=88):
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original)
        if width > image.width:
            return None
        if image.mode not in ('RGB', 'RGBA'):
            image = image.convert('RGBA' if 'transparency' in image.info else 'RGB')
        height = round(image.height * width / image.width)
        if image.size != (width, height):
            image = image.resize((width, height), Image.Resampling.LANCZOS)
        image.save(destination, 'WEBP', lossless=cad, quality=100 if cad else quality,
                   method=6, icc_profile=original.info.get('icc_profile', b''))
    return width, height


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files', nargs='+', type=Path)
    parser.add_argument('--profile', choices=('hero', 'render', 'board', 'cad'), required=True)
    parser.add_argument('--quality', type=int, choices=range(85, 91), default=88)
    args = parser.parse_args()
    widths = {
        'hero': (480, 960, 1440, 1920),
        'render': (480, 800, 1280, 1600),
        'board': (480, 960, 1600),
        'cad': (480, 800, 1200),
    }[args.profile]
    for source in args.files:
        for width in widths:
            destination = source.with_name(f'{source.stem}-preview-{width}.webp')
            result = write_webp(source, destination, width, cad=args.profile == 'cad', quality=args.quality)
            if result:
                print(f'{destination}: {result[0]}×{result[1]}, {destination.stat().st_size:,} bytes')


if __name__ == '__main__':
    main()
