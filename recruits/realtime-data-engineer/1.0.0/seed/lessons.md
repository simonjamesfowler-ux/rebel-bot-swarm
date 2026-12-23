# Lessons

- LESSON: The official Python package polls a running terminal and has no push events: a tight poll loop costs CPU, while a file or socket push from an expert advisor gives each tick as it happens. (seed v1.0.0)
- LESSON: A broker's server time is not UTC and usually moves with daylight saving: store UTC and keep the offset beside it. (seed v1.0.0)
- LESSON: Measure each hop before speeding up any one of them: the slow hop is often not the one you expect. (seed v1.0.0)
- LESSON: Redraw a live chart on a fixed budget (for example 10 to 30 times a second), not on every tick; batch the ticks between frames. (seed v1.0.0)
- LESSON: Keep the last minutes in an in-memory ring buffer and history in columnar files or a database: never query the history store for each tick. (seed v1.0.0)

## Own lessons (newest at the end)
