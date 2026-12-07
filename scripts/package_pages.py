#!/usr/bin/env python3
"""Create/check the repository's Cloudflare Pages direct-upload archive from dist/."""
import argparse
import hashlib
from pathlib import Path
import sys
from zipfile import ZIP_DEFLATED, BadZipFile, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'
ARCHIVE = ROOT / 'Cloudflare-Pages-deploy.zip'


def build_files():
    if not (DIST / 'index.html').is_file() or not (DIST / 'pet' / 'characters' / 'reimu.png').is_file():
        raise RuntimeError('dist/ 不完整；请先运行 npm ci 和 npm run build。')
    return {p.relative_to(DIST).as_posix(): p for p in sorted(DIST.rglob('*')) if p.is_file()}


def check(files):
    with ZipFile(ARCHIVE) as archive:
        names = [entry.filename for entry in archive.infolist() if not entry.is_dir()]
        if len(names) != len(set(names)) or set(names) != set(files):
            raise RuntimeError('部署包文件列表与 dist/ 不一致，请重新打包。')
        for name, path in files.items():
            if hashlib.sha256(archive.read(name)).digest() != hashlib.sha256(path.read_bytes()).digest():
                raise RuntimeError(f'部署包内容过期：{name}；请重新打包。')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='verify the archive matches the current build')
    args = parser.parse_args()
    try:
        files = build_files()
        if args.check:
            check(files)
            print(f'部署包与 dist/ 一致：{len(files)} 个文件。')
            return
        # Stable ordering and timestamps keep unchanged builds reproducible.
        with ZipFile(ARCHIVE, 'w', compression=ZIP_DEFLATED, compresslevel=9) as archive:
            for name, path in files.items():
                info = ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
                info.compress_type = ZIP_DEFLATED
                info.external_attr = 0o644 << 16
                archive.writestr(info, path.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
        check(files)
        print(f'已生成并验证 {ARCHIVE.name}：{len(files)} 个文件。')
    except (OSError, RuntimeError, BadZipFile) as error:
        print(f'部署包错误：{error}', file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    main()
