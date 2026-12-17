'use strict';
/* Reads a streaming HTTP response and hands each piece of text to onData as it arrives. fetchFn is Electron's net.fetch (or fetch in tests). Returns a function that stops the stream. */
function startStream(fetchFn, url, headers, onData, onEnd) {
  const ac = new AbortController();
  let finished = false;
  const end = (err) => { if (finished) return; finished = true; try { onEnd(err || null); } catch (e) { } };
  (async () => {
    try {
      const res = await fetchFn(url, { signal: ac.signal, cache: 'no-store', headers });
      if (!res.ok) { end('HTTP ' + res.status); return; }
      const rd = res.body.getReader(), dec = new TextDecoder();
      for (;;) {
        const r = await rd.read();
        if (r.done) break;
        if (finished) return;
        const t = dec.decode(r.value, { stream: true });
        if (t) onData(t);
      }
      end(null);
    } catch (err) { end(ac.signal.aborted ? 'stopped' : String(err && err.message || err)); }
  })();
  return () => { finished = true; try { ac.abort(); } catch (e) { } };
}
module.exports = { startStream };
