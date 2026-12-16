---
tile: 1-6
title: The no-flash script
---

# The no-flash script

```html
<script>try{var t=localStorage.getItem('tb-theme');
if(t==='light'||t==='dark'||t==='auto')
document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
```

Put it in the head, before the stylesheet. Without storage the page falls back to Auto.

`<tb-theme>` fires `tb-theme-change` with the chosen value and the resolved scheme. The `for` attribute points it at one element instead of the page.
