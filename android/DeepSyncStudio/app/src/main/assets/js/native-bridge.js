/* DeepSync Studio — native bridge shim
 * Exposes window.Native.* with graceful fallbacks when AndroidBridge is absent
 * (e.g. running in a desktop browser for design review).
 */
(function () {
  var has = typeof window.AndroidBridge !== 'undefined';
  var B = has ? window.AndroidBridge : null;

  function noop() {}
  function warn(name) {
    return function () {
      console.warn('[Native] ' + name + ' unavailable (no AndroidBridge). Running web stub.');
    };
  }

  window.Native = {
    available: has,

    toast: function (msg) {
      if (has) { try { B.showToast(String(msg)); return; } catch (e) {} }
      if (typeof window.showToast === 'function') window.showToast(msg, 'info');
    },

    pickVideo: function () {
      if (has) { try { B.pickVideo(); return; } catch (e) {} }
      // web fallback: open hidden <input type=file>
      var inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'video/*';
      inp.onchange = function (ev) {
        var f = ev.target.files && ev.target.files[0];
        if (!f) return;
        var url = URL.createObjectURL(f);
        window.dispatchEvent(new CustomEvent('videoPicked', { detail: { path: url, name: f.name } }));
      };
      inp.click();
    },

    pickImage: function () {
      if (has) { try { B.pickImage(); return; } catch (e) {} }
      var inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      inp.onchange = function (ev) {
        var f = ev.target.files && ev.target.files[0];
        if (!f) return;
        var url = URL.createObjectURL(f);
        window.dispatchEvent(new CustomEvent('imagePicked', { detail: { path: url, name: f.name } }));
      };
      inp.click();
    },

    saveVideo: function (sourcePath, fileName) {
      if (has) { try { B.saveVideo(sourcePath, fileName); return; } catch (e) {} }
      window.dispatchEvent(new CustomEvent('videoSaved', { detail: fileName }));
    },

    detectFaces: function (imagePath) {
      if (has) { try { return JSON.parse(B.detectFaces(imagePath) || '{}'); } catch (e) { return { error: String(e) }; } }
      return { error: 'no_native_bridge', count: 0, faces: [] };
    },

    getVideoInfo: function (path) {
      if (has) { try { return JSON.parse(B.getVideoInfo(path) || '{}'); } catch (e) { return {}; } }
      return { duration: 0, width: 1920, height: 1080, fps: 30 };
    },

    deviceInfo: function () {
      if (has) { try { return JSON.parse(B.deviceInfo() || '{}'); } catch (e) { return {}; } }
      return { manufacturer: 'web', model: navigator.userAgent, sdk: 0 };
    },

    paths: function () {
      if (!has) return { app: '/tmp', cache: '/tmp', external: '/tmp' };
      try {
        return { app: B.getAppPath(), cache: B.getCachePath(), external: B.getExternalPath() };
      } catch (e) { return { app: '', cache: '', external: '' }; }
    },

    openUrl: function (url) {
      if (has) { try { B.openUrlInBrowser(url); return; } catch (e) {} }
      window.open(url, '_blank');
    },

    log: warn('log')
  };

  // Auto-bind to common UI hooks so the Pro UI's stub buttons actually trigger native.
  window.nativeReady = function () {
    window.dispatchEvent(new CustomEvent('nativeReady', { detail: window.Native }));
    if (typeof window.showToast === 'function') {
      window.showToast('Native bridge ready (' + window.Native.deviceInfo().model + ')', 'success');
    }
  };

  // Auto-route the Pro UI's uploadVideo() helper to native pickVideo when present.
  var origUpload = window.uploadVideo;
  window.uploadVideo = function () {
    window.Native.pickVideo();
    if (typeof origUpload === 'function') try { origUpload(); } catch (e) {}
  };
})();