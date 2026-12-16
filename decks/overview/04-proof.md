---
tile: 0-3
title: The numbers
---

# The numbers

The same todo app, built by an agent twice.

<style>
.bench{border-collapse:separate;border-spacing:0;margin-block:.4em .2em;font-variant-numeric:tabular-nums;line-height:1.3}
.bench th,.bench td{padding:.32em .9em;border:0;text-align:start}
.bench thead th{font-size:.75em;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:color-mix(in srgb,var(--deck-fg) 60%,transparent);padding-bottom:.45em}
.bench .num{text-align:end}
.bench tbody tr+tr td{border-top:1px solid color-mix(in srgb,var(--tb-border-color) 45%,transparent)}
.bench .ico{width:2em;padding-inline:0 .5em}
.bench .ico span{display:grid;place-items:center;width:1.7em;height:1.7em;border-radius:50%;color:var(--deck-accent);background:color-mix(in srgb,var(--deck-accent) 14%,transparent)}
.bench .ico svg{width:1em;height:1em}
.bench .us{background:color-mix(in srgb,var(--deck-accent) 10%,transparent);font-weight:700;font-size:1.12em;color:var(--deck-fg)}
.bench thead .us{font-size:.75em;color:var(--deck-accent);border-radius:.6em .6em 0 0}
.bench tbody tr:last-child .us{border-radius:0 0 .6em .6em}
.bench .them{color:color-mix(in srgb,var(--deck-fg) 65%,transparent)}
</style>
<table class="bench">
<thead><tr><th class="ico"></th><th>Measure</th><th class="num us"><code>tilesAndButtons</code></th><th class="num them">React</th></tr></thead>
<tbody>
<tr><td class="ico"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></span></td><td>Code, gzipped</td><td class="num us">7 kB</td><td class="num them">72 kB</td></tr>
<tr><td class="ico"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span></td><td>Add 1,000 todos</td><td class="num us">55 ms</td><td class="num them">390 ms</td></tr>
<tr><td class="ico"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></span></td><td>DOM changes for 1,000</td><td class="num us">1,005</td><td class="num them">10,001</td></tr>
<tr><td class="ico"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/></svg></span></td><td>JS memory after</td><td class="num us">1.7 MB</td><td class="num them">5.2 MB</td></tr>
<tr><td class="ico"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v12"/></svg></span></td><td>Agent cost</td><td class="num us">$0.59</td><td class="num them">$0.64</td></tr>
</tbody>
</table>

Chromium, one machine. React wins a few single steps. [Benchmark](https://github.com/tilesbuttons/tilesAndButtons/tree/main/bench/todomvc). `tilesDeck` against Slidev is in [this post](https://simplewaytolive.com/posts/2026-12-06-tilesdeck/page2-4.html).
