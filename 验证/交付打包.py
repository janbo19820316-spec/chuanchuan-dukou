"""生成本地持续开发副本的交付包。请先执行试玩打包和回归测试。"""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import shutil
import sys
sys.stdout.reconfigure(encoding='utf-8')
root = Path(__file__).resolve().parents[1]
if root.name != '串串渡口-持续开发':
    raise RuntimeError('请从持续开发目录运行，保留独立发行版本')
for folder,label in [(root/'微信小游戏','微信工程'),(root,'完整交付包')]:
    target=root.parent/(root.name+'-'+label+'.zip')
    temp=target.with_suffix('.zip.tmp')
    files=[p for p in folder.rglob('*') if p.is_file() and not p.is_symlink()
           and p.name!='project.private.config.json'
           and not any(i.startswith('.') or i in ('node_modules','__pycache__') for i in p.relative_to(folder).parts)
           and p.suffix not in ('.zip','.tmp','.log','.pyc')]
    with ZipFile(temp,'w',ZIP_DEFLATED,compresslevel=7) as z:
        for p in files:
            z.write(p,p.relative_to(folder.parent))
    with ZipFile(temp) as z:
        if z.testzip() or len(z.namelist())!=len(files):
            raise RuntimeError('交付包文件不完整')
        for p in files:
            if z.read(p.relative_to(folder.parent).as_posix())!=p.read_bytes():
                raise RuntimeError('文件校验失败 '+p.name)
    if target.exists():
        shutil.copy2(target,target.with_suffix('.上一版.zip'))
    temp.replace(target)
    print(target.name,len(files),target.stat().st_size)
