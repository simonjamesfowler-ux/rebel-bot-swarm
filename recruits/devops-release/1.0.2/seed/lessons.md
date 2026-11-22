# Lessons

- LESSON: A scheduled release window beats many daytime pushes. (seed v1.0.2)
- LESSON: A lock with a time limit stops two people deploying at once. (seed v1.0.2)
- LESSON: A file changed on live after staging holds the release: never install over a fix. (seed v1.0.2)
- LESSON: Never run a deploy script just to see its help: it may run the deploy. (seed v1.0.2)
- LESSON: Cancelling one queued release can break the ones built on it: check the queue after every cancel. (seed v1.0.2)

## Learned by the master (promoted, proven)
- LESSON: When two release batches touch the same file, stage the earlier batch before the next one commits to it, or put both in one batch: staging from the latest commit carries the later batch's work. (seed v1.0.2, learned 2026-11-22, proof: seen twice: tonight's split batches and an earlier recorded incident)
- LESSON: In a package other people will install, give a field a generic name (for example for_owner), not the owner's own name. (seed v1.0.2, learned 2026-11-22, proof: verdict good: the release built with it was judged good by the user)
- LESSON: Every release: refresh the screenshots and run the docs check, so the page and the guide match the version. (seed v1.0.2, learned 2026-11-22, proof: verdict good: the release was judged good, and the owner made it a standing rule)
- LESSON: A temporary folder shared by several agents can hold another agent's script: a stray file there shadowed a standard module and ran another tool's code. Keep your files in your own subfolder and run Python isolated (python -I). (seed v1.0.2, learned 2026-11-22, proof: seen twice: two members on 22 Nov)

## Own lessons (newest at the end)
