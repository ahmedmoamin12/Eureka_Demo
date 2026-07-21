// Scales #stage to fill the browser window edge-to-edge (cover, not letterboxed) —
// so no page background is ever visible around the recording canvas, whatever window size is used.
(function () {
  var stage = document.getElementById('stage');
  function fit() {
    var scale = Math.max(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = 'scale(' + scale + ')';
  }
  fit();
  window.addEventListener('resize', fit);
})();
