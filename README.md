# Data Structures & Algorithms, Visualized

Every core data structure and algorithm, explained in plain English, with Java and C# code and an interactive visualizer.

**Live site:** https://aaravshah13.github.io/Data-Structures-and-Algorithms-Portfolio/

## Layout
- `index.html`, `assets/`: the website (plain HTML/CSS/JS, no build step needed to view)
- `assets/lessons-*.js`: lesson text
- `assets/viz*.js`: the visualizers
- `code/java`, `code/cs`: one runnable program per lesson, in each language

## After editing code
```bash
python3 tools/build.py        # embeds code/ into the site
tools/test_code.sh            # compiles and runs every Java and C# file
```
