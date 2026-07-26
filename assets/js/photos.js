// Portfolio ("inspiration") photo shuffler.
//
// - Reads the photo list from assets/photos/manifest.json (edit that file
//   to add/remove photos — no other code changes needed).
// - On load: picks 4 random photos, flashes through the first 3, and
//   settles on the 4th as the persistent display.
// - Clicking the photo swaps in a new random photo.
// - Bandwidth-conscious: only ever loads one photo at a time (never
//   preloads the whole folder), and photos are pre-sized/compressed for web.

(function () {
  var PHOTO_DIR = 'assets/photos/';
  var SHUFFLE_DELAY_MS = 260;

  var frame = document.getElementById('photo-frame');
  var img = document.getElementById('photo-img');
  if (!frame || !img) return;

  var manifest = [];
  var current = null;

  function shuffle(array) {
    var arr = array.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function randomPhoto(exclude) {
    var pool = manifest.filter(function (name) { return name !== exclude; });
    if (pool.length === 0) pool = manifest;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // Loads one image at a time and only swaps the visible <img> once the
  // new file has actually downloaded, so there's never more than one
  // in-flight request and no flash of a broken image.
  function showPhoto(filename) {
    return new Promise(function (resolve) {
      var loader = new Image();
      loader.onload = function () {
        img.classList.remove('is-visible');
        img.src = PHOTO_DIR + filename;
        img.alt = 'portfolio photo';
        // allow the opacity transition to run on the next frame
        requestAnimationFrame(function () {
          img.classList.add('is-visible');
        });
        current = filename;
        resolve();
      };
      loader.onerror = resolve;
      loader.src = PHOTO_DIR + filename;
    });
  }

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function introShuffle() {
    var picks = shuffle(manifest).slice(0, Math.min(4, manifest.length));
    // if fewer than 4 photos exist, pad by repeating random picks
    while (picks.length < 4 && manifest.length > 0) {
      picks.push(randomPhoto(picks[picks.length - 1]));
    }

    var chain = Promise.resolve();
    picks.forEach(function (filename, index) {
      chain = chain.then(function () { return showPhoto(filename); });
      if (index < picks.length - 1) {
        chain = chain.then(function () { return wait(SHUFFLE_DELAY_MS); });
      }
    });
    return chain;
  }

  function handleClick() {
    var next = randomPhoto(current);
    showPhoto(next);
  }

  fetch(PHOTO_DIR + 'manifest.json')
    .then(function (res) { return res.json(); })
    .then(function (data) {
      manifest = data.photos || [];
      if (manifest.length === 0) return;
      introShuffle();
      frame.addEventListener('click', handleClick);
      frame.setAttribute('role', 'button');
      frame.setAttribute('tabindex', '0');
      frame.setAttribute('aria-label', 'Click to see another photo');
      frame.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      });
    })
    .catch(function (err) {
      console.error('Could not load photo manifest', err);
    });
})();
