"""Run from the repository root. Generated TeX files compile independently."""
from pathlib import Path
import re
header=r'''\documentclass[11pt,a4paper]{article}
\usepackage[margin=23mm,top=26mm,bottom=25mm,headheight=15pt]{geometry}
\usepackage{fontspec,xcolor,fancyhdr}
\setmainfont{P052}
\setsansfont{DejaVu Sans}
\newfontfamily\kr{Noto Sans CJK KR}
\definecolor{ink}{HTML}{19353C}
\definecolor{teal}{HTML}{087767}
\definecolor{muted}{HTML}{567071}
\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\sffamily\small\color{teal}\bfseries GutLog\quad /\quad ASSIGNMENT 3}
\fancyhead[R]{\sffamily\small\color{muted}Introduction to AI Programming}
\fancyfoot[L]{\sffamily\small\color{muted}Hyeonil Cho\quad /\quad Fall 2026}
\fancyfoot[R]{\sffamily\small\color{teal}DOCNAME\qquad\thepage}
\renewcommand{\headrulewidth}{0.3pt}
\setlength{\parindent}{0pt}\setlength{\parskip}{5pt}
\setlength{\emergencystretch}{3em}
\begin{document}\color{ink}
{\sffamily\bfseries\fontsize{21}{26}\selectfont TITLE\par}
'''
def escape(s):
    s=s.replace('_',r'\_').replace('&',r'\&').replace('%',r'\%').replace(chr(96),'')
    return re.sub(r'\*\*(.+?)\*\*',r'{\\sffamily\\bfseries\\small\\color{teal} \1}',s)
for file,title,short in [('PRD','Product Requirements Document','Product requirements'),('AI_Development_Report','AI-Assisted Development Report','AI development')]:
    lines=[header.replace('TITLE',title).replace('DOCNAME',short)]
    for line in Path(file+'.md').read_text(encoding='utf8').splitlines()[1:]:
        s=escape(line.strip())
        if not s:continue
        if s.startswith('## '):s=r'\par\vspace{5pt}{\sffamily\bfseries\large\color{teal} '+s[3:]+r'\par}\nopagebreak'
        elif s.startswith('“'):s=r'{\kr\fontsize{9.6}{15}\selectfont\XeTeXlinebreaklocale "ko"\XeTeXlinebreakskip=0pt plus 1pt '+s+r'\par}'
        elif s.startswith('- '):s=r'\hangindent=1.25em\textcolor{teal}{\textbullet}\quad '+s[2:]+r'\par'
        elif line.strip().endswith('**'):s=r'\vspace{4pt}'+s+r'\par\nopagebreak'
        else:s+=r'\par'
        lines.append(s)
    Path('docs/'+file+'.tex').write_text('\n'.join(lines)+r'\end{document}',encoding='utf8')
