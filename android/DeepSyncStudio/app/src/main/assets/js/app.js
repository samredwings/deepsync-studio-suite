document.addEventListener('DOMContentLoaded', () => {
  route();
  if (window.Android && window.Android.toast) {
    console.log('Native bridge ready:', window.Android.getDeviceInfo());
  }
});