import json
import re
import os

md_path = os.path.join(os.path.dirname(__file__), '../learning_plan.md')
notebook_path = os.path.join(os.path.dirname(__file__), '../Python_MySQL_50_Challenges.ipynb')

with open(md_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

cells = []

# Add Title Cell
cells.append({
    "cell_type": "markdown",
    "metadata": {},
    "source": ["# Python & MySQL 50 Challenges\n", "Based on learning_plan.md"]
})

current_section = None
current_question_md = []
capture_question = False

def flush_question():
    global current_question_md, cells
    if current_question_md:
        # Create Markdown cell for the question
        cells.append({
            "cell_type": "markdown",
            "metadata": {},
            "source": current_question_md
        })
        # Create Empty Code cell
        cells.append({
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": []
        })
        current_question_md = []

for line in lines:
    line_stripped = line.strip()
    
    # Section Header
    if line_stripped.startswith('### '):
        flush_question() # Flush previous question if any
        capture_question = False
        # Add section header
        cells.append({
            "cell_type": "markdown",
            "metadata": {},
            "source": [line]
        })
        continue

    # Question Start (e.g., "1. **" or "1. [x] **")
    # Regex for "number. " at start of line
    if re.match(r'^\d+\.\s', line_stripped):
        flush_question() # Flush previous
        capture_question = True
        current_question_md.append(line)
    elif capture_question:
        # If we are inside a question, check if it's a new section or end of file
        # But we already handle '###' above. 
        # Just check if it looks like a new list item that ISN't a question (e.g. sub-list).
        # Assuming the questions are the top-level numbered list.
        current_question_md.append(line)
    else:
        # Content between sections or before first question
        # We can ignore or add as markdown.
        # Let's add non-question text to the previous section cell or a new markdown cell?
        # To keep it simple, only capture questions and explicit sections.
        # But wait, descriptions under '###' might be useful. 
        pass

# Flush last question
flush_question()

notebook_content = {
    "cells": cells,
    "metadata": {
        "kernelspec": {
            "display_name": "Python 3",
            "language": "python",
            "name": "python3"
        },
        "language_info": {
            "codemirror_mode": {
                "name": "ipython",
                "version": 3
            },
            "file_extension": ".py",
            "mimetype": "text/x-python",
            "name": "python",
            "nbconvert_exporter": "python",
            "pygments_lexer": "ipython3",
            "version": "3.x"
        }
    },
    "nbformat": 4,
    "nbformat_minor": 2
}

with open(notebook_path, 'w', encoding='utf-8') as f:
    json.dump(notebook_content, f, indent=2, ensure_ascii=False)

print(f"Generated notebook with {len(cells)} cells at {notebook_path}")
