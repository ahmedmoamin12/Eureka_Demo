// Shared playback runtime for a single scene file.
// Reveals every [data-t] element at its millisecond offset, then holds on the final frame (no loop) —
// each scene is recorded as its own clip, so looping back to blank would waste a take.
(function () {
  var root = document.getElementById('stage');
  var startTs = null;

  function resolveHold() {
    // A scene with a voiceover track pins its runtime to the audio's real length
    // (set as a scene-local constant — see window.AUDIO_HOLD_MS in that scene's <script>).
    if (window.AUDIO_HOLD_MS) return window.AUDIO_HOLD_MS;
    var last = 0;
    root.querySelectorAll('[data-t]').forEach(function (el) {
      last = Math.max(last, +el.dataset.t);
    });
    return last + 4000; // hold 4s after the last reveal — leaves room for Kuwaiti narration audio
  }

  var holdUntil = resolveHold();

  function reveal(ms) {
    root.querySelectorAll('[data-t]').forEach(function (el) {
      var t = +el.dataset.t;
      if (ms >= t) {
        if (el.id === 's1typing' && ms >= (window.S1_REPLY_AT || 999999)) { el.style.display = 'none'; return; }
        if (el.id === 's1reply' && ms >= (window.S1_REPLY_AT || 999999)) { el.style.display = ''; el.classList.add('show'); return; }
        if (el.id === 's1reply') return;
        el.classList.add('show');
      }
    });
    root.querySelectorAll('[data-count]').forEach(function (el) {
      var t = +el.closest('[data-t]').dataset.t;
      if (ms >= t && !el.dataset.done) {
        el.dataset.done = '1';
        animateCount(el, +el.dataset.count);
      }
    });
  }

  function animateCount(el, target) {
    var start = performance.now(), dur = 900;
    function step(ts) {
      var p = Math.min(1, (ts - start) / dur);
      el.textContent = Math.round(p * target);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function tick(ts) {
    if (startTs === null) startTs = ts;
    var ms = ts - startTs;
    reveal(ms);
    if (ms < holdUntil) requestAnimationFrame(tick);
    else notifyDone();
  }

  var notified = false;
  function notifyDone() {
    if (notified) return;
    notified = true;
    try { window.parent.postMessage({ type: 'scene-visuals-done' }, '*'); } catch (e) {}
  }

  requestAnimationFrame(tick);

  // If this scene has a voiceover <audio>, the real "done" signal is the audio
  // actually finishing — not just the visual clock reaching its estimated hold.
  // This is what stops a scene from cutting off before its narration ends.
  var vo = document.getElementById('vo');
  if (vo) {
    vo.addEventListener('ended', function () {
      try { window.parent.postMessage({ type: 'scene-audio-ended' }, '*'); } catch (e) {}
    });
  }
})();
