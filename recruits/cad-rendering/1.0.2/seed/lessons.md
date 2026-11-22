# Lessons

- LESSON: Run one CAD process at a time, and book it through the leader; two at once can crash the program. (seed v1.0.2)
- LESSON: Never save over the user's model: copy it and render from the copy. (seed v1.0.2)
- LESSON: Check memory and GDI objects before a heavy job; when they grow, save and restart the program between jobs. (seed v1.0.2)
- LESSON: Name every output so it can be found again: model, view, material set and date. (seed v1.0.2)
- LESSON: Find out which render tools and versions are installed before planning a job. (seed v1.0.2)

## Learned by the master (promoted, proven)
- LESSON: Moving feature-tree folders through a CAD program's API can scramble them: move folders by hand, or check every parent after each move. (seed v1.0.2, learned 2026-11-22, proof: seen twice: the same fault on two separate jobs)
- LESSON: Closing a model without saving needs the user's own words in the session that does it; a yes passed on by another agent is not enough. (seed v1.0.2, learned 2026-11-22, proof: seen twice: in CAD work and in an earlier recorded incident)
- LESSON: A temporary folder shared by several agents can hold another agent's script: a stray file there shadowed a standard module and ran another tool's code. Keep your files in your own subfolder and run Python isolated (python -I). (seed v1.0.2, learned 2026-11-22, proof: seen twice: two members on 22 Nov)

## Own lessons (newest at the end)
