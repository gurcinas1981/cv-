#!/usr/bin/env python3
"""Losslessly compact unsigned PDFs and verify page content before replacement."""
import argparse
import hashlib
import re
from pathlib import Path
from tempfile import TemporaryDirectory

import fitz


def fingerprints(doc):
    for page in doc:
        pixels = page.get_pixmap(matrix=fitz.Matrix(.75, .75), alpha=False)
        links = [(link.get('kind'), tuple(link['from']), link.get('uri'), link.get('page'))
                 for link in page.get_links()]
        yield tuple(page.rect), page.rotation, page.get_text(), links, hashlib.sha256(pixels.samples).hexdigest()


def optimize(path, strip_local_title=False, write=False):
    with TemporaryDirectory() as temp:
        output = Path(temp) / path.name
        with fitz.open(path) as original:
            if original.is_encrypted or original.get_sigflags() > 0 or original.is_form_pdf:
                return 'skipped: encrypted, signed or form PDF'
            metadata = original.metadata
            local_title = strip_local_title and bool(re.match(r'^[A-Z]:\\', metadata.get('title', ''), re.I))
            if local_title:
                metadata['title'] = path.stem.replace('-', ' ').upper()
                original.set_metadata(metadata)
                original.del_xml_metadata()
            expected = list(fingerprints(original))
            toc = original.get_toc()
            original.save(output, garbage=4, deflate=True, use_objstms=1)
        with fitz.open(output) as result:
            if list(fingerprints(result)) != expected or result.get_toc() != toc:
                raise ValueError(f'{path}: render, text, links or bookmarks changed')
        original_size, optimized_size = path.stat().st_size, output.stat().st_size
        if write and (optimized_size < original_size or local_title):
            path.write_bytes(output.read_bytes())
        return f'{original_size:,} → {optimized_size:,} bytes; page checks passed' + ('; local title removed' if local_title else '')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files', type=Path, nargs='+')
    parser.add_argument('--write', action='store_true')
    parser.add_argument('--strip-local-title', action='store_true')
    args = parser.parse_args()
    for file in args.files:
        print(f'{file}: {optimize(file, args.strip_local_title, args.write)}', flush=True)
