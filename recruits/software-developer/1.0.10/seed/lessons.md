# Lessons

- LESSON: A new page needs every registry the app keeps (access, search, help) in the same change. (seed v1.0.10)
- LESSON: One script syntax error can blank a whole page with no error shown. (seed v1.0.10)
- LESSON: Bump the stylesheet cache-buster, or phones keep the old copy. (seed v1.0.10)
- LESSON: Stage files by name after a status check; never add everything when others share the folder. (seed v1.0.10)

## Learned by the master (promoted, proven)
- LESSON: Write code and patch scripts with a file-writing tool, never through a shell heredoc, sed or a one-line interpreter: backslashes and newlines get mangled. Compile the result and scan it for control bytes before running it. (seed v1.0.6, learned 2026-11-22, proof: seen twice: three members hit it on 21 and 22 Nov)
- LESSON: A temporary folder shared by several agents can hold another agent's script: a stray file there shadowed a standard module and ran another tool's code. Keep your files in your own subfolder and run Python isolated (python -I). (seed v1.0.6, learned 2026-11-22, proof: seen twice: two members on 22 Nov)
- LESSON: In a working tree that other agents share, never leave a change staged: commit a deletion at once through a temporary index (read the tree, remove, write the tree, commit), or the next agent's commit carries it. (seed v1.0.6, learned 2026-11-22, proof: seen twice: in tonight's work and in an earlier recorded incident)
- LESSON: Before you insert a line by script, read the line ending from the bytes of the target file and write with the same one; chain the commit so that it runs only if the edit worked. (seed v1.0.10, learned 2026-12-23, proof: seen twice: 23 Dec)

## Own lessons (newest at the end)
