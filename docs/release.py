"""Insert two supplied public URLs once. Run from the repository root."""
import re
import sys
from pathlib import Path
import fitz

if len(sys.argv)!=3:
    raise SystemExit("Usage: python docs/release.py GITHUB_URL VERCEL_URL")
gh,vc=[url.rstrip('/') for url in sys.argv[1:]]
if not re.fullmatch(r'https://github\.com/[a-zA-Z0-9-]+/[a-zA-Z0-9._-]+',gh) or not re.fullmatch(r'https://[a-zA-Z0-9.-]+',vc):
    raise SystemExit("Use a GitHub repository and an HTTPS production origin without query strings.")
links={'PENDING_VERCEL':vc,'PENDING_GITHUB':gh}
files={}
for name in ['README','AI_Development_Report','SUBMISSION','PRD']:
    path=Path(name+'.md')
    text=path.read_text(encoding='utf8')
    if name=='PRD':
        text+='\n**Release links**  \nGitHub Repository URL — PENDING_GITHUB  \nVercel Deployment URL — PENDING_VERCEL\n'
    for key,url in links.items():
        if text.count(key)!=1:
            raise SystemExit('Expected original placeholders in '+name)
        text=text.replace(key,url)
    files[path]=text
for name in ['PRD','AI_Development_Report']:
    path=Path(name+'.pdf')
    doc=fitz.open(path)
    page=doc[-1]
    for index,(key,url) in enumerate(links.items()):
        if name=='PRD':
            x,y=66,705+index*22
            urltext=('Vercel: ' if index==0 else 'GitHub: ')+url
        else:
            rect,=page.search_for(key)
            x,y=rect.x0,rect.y1-3
            page.add_redact_annot(rect,fill=(1,1,1))
            page.apply_redactions()
            urltext=url
        size=min(10,(page.rect.width-x-55)/fitz.get_text_length(urltext,fontname='helv',fontsize=1))
        if size<7:raise SystemExit('Use a shorter public URL')
        page.insert_text((x,y),urltext,fontsize=size,color=(0.03,0.38,0.34))
        page.insert_link({'kind':fitz.LINK_URI,'from':fitz.Rect(x,y-11,page.rect.width-50,y+3),'uri':url})
    files[path]=doc.tobytes(garbage=4,deflate=True)
    doc.close()
for path,data in files.items():
    path.write_bytes(data if isinstance(data,bytes) else data.encode('utf8'))
exec(compile(Path('docs/render.py').read_text(encoding='utf8'),'docs/render.py','exec'))
print('Links inserted. Review both PDFs and verify signed-out access separately.')
