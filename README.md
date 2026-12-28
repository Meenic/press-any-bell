# Press Any Bell

An apartment building with one small browser game in each flat. Ring a bell to
play, then slip a note under the door to tell me what to improve.

It's free and there's no account.

<table>
<tr>
<td width="33%" valign="top"><img src="public/covers/wicktock.jpg" alt="Wicktock"><br><b>Wicktock</b><br>Time only moves where your lantern shines.</td>
<td width="33%" valign="top"><img src="public/covers/small-hours.jpg" alt="Small Hours"><br><b>Small Hours</b><br>One room. It is three in the morning.</td>
<td width="33%" valign="top"><img src="public/covers/quillan-bay.jpg" alt="Quillan Bay, 2007"><br><b>Quillan Bay, 2007</b><br>A small internet, stopped in December 2007.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="public/covers/domino-sandbox.jpg" alt="Domino sandbox"><br><b>Domino sandbox</b><br>Draw a line, get a run of dominoes, knock it down.</td>
<td width="33%" valign="top"><img src="public/covers/secondhand-legends.jpg" alt="Secondhand Legends"><br><b>Secondhand Legends</b><br>Keep a shop at the edge of a dangerous valley.</td>
<td width="33%" valign="top"><img src="public/covers/kandil.jpg" alt="Kandil"><br><b>Kandil</b><br>Dig for colour. Get home before the oil runs out.</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="public/covers/in-your-stead.jpg" alt="In Your Stead"><br><b>In Your Stead</b><br>No jump, no sword. You can only trade places.</td>
<td width="33%" valign="top"><img src="public/covers/palimpsest.jpg" alt="Palimpsest"><br><b>Palimpsest</b><br>Nations come and go. The land remembers them all.</td>
</tr>
</table>

## Try it on your computer

You need Node.js and pnpm.

```
pnpm install
cp .dev.vars.example .dev.vars
pnpm dev
```

It's plain HTML, CSS and JavaScript, with a small Cloudflare Worker for the
notes. Putting it online and adding games is in
[docs/running-it.md](docs/running-it.md).
