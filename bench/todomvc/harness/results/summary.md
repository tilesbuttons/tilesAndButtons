# TodoMVC bench

### Size and load (Lighthouse mobile, median of 3)

| | tilesandbuttons | react |
|---|---:|---:|
| JS + CSS gzip (KB) | 9.5 | 69.9 |
| Requests | 7 | 3 |
| Lighthouse score | 100 | 100 |
| LCP (ms) | 952 | 1237 |
| TBT (ms) | 0 | 0 |
| Lighthouse transfer (KB) | 11.8 | 70.8 |

### Runtime with 1000 todos: median ms until DOM settled (min-max of 5 loads)

| | tilesandbuttons | react |
|---|---:|---:|
| add | 69.7 (66.2-90.8) | 637.4 (544-984.5) |
| toggleAll | 21.6 (20.4-25.3) | 49.8 (37.4-72.9) |
| filterActive | 26.8 (24.1-35.3) | 40.1 (26.6-49) |
| filterCompleted | 25.9 (25.3-33.6) | 53.5 (44-81.9) |
| clearCompleted | 5.6 (5.2-11.2) | 8.4 (5.8-12.8) |
| addOne | 3.9 (3.5-4.3) | 31.8 (29.3-32.7) |
| toggleOne | 7.4 (3.1-13.9) | 4.9 (4.6-6.3) |
| editOne | 11 (6.6-16.2) | 11.3 (9.1-16.7) |
| deleteOne | 8.8 (6.7-10.3) | 10.1 (4-12.6) |
| toggleOneActive | 7.5 (4.7-8.5) | 7.8 (6.2-14.9) |

### DOM mutation records / nodes and attributes changed, per step

| | tilesandbuttons | react |
|---|---:|---:|
| add (budget 3005) | 3002 / 4002 | 10001 / 10001 **OVER BUDGET** (10001 > 3005) |
| toggleAll (budget 3005) | 1003 / 1004 | 4008 / 4008 **OVER BUDGET** (4008 > 3005) |
| filterActive (budget 3005) | 1002 / 1002 | 1005 / 1005 |
| filterCompleted (budget 3005) | 3 / 1002 | 1005 / 1005 |
| clearCompleted (budget 3005) | 1003 / 1003 | 2 / 2 |
| addOne (budget 5) | 3 / 4 | 13 / 13 **OVER BUDGET** (13 > 5) |
| toggleOne (budget 5) | 4 / 5 | 12 / 12 **OVER BUDGET** (12 > 5) |
| editOne (budget 5) | 3 / 4 | 15 / 15 **OVER BUDGET** (15 > 5) |
| deleteOne (budget 5) | 2 / 2 | 5 / 5 |
| toggleOneActive (budget 5) | 5 / 6 | 6 / 6 **OVER BUDGET** (6 > 5) |

### Memory after adding todos

| | tilesandbuttons | react |
|---|---:|---:|
| JS heap after GC (MB) | 1.72 | 5.24 |
| JS heap at load (MB) | 1.32 | 1.75 |
| DOM nodes | 16132 | 6064 |

react: OVER BUDGET on add (10001 > 3005), toggleAll (4008 > 3005), addOne (13 > 5), toggleOne (12 > 5), editOne (15 > 5), toggleOneActive (6 > 5).

Machine: Intel(R) Core(TM) i7-10875H CPU @ 2.30GHz x16, 32 GB, Windows_NT 10.0.26300, Chromium 159.0.8154.6, Lighthouse 12.8.2, Node v22.11.0.
