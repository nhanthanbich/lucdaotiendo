// Sơn Hà Đồ: chỉ đổi đường nạp ảnh của lớp nền bản đồ thế giới; dữ liệu bản đồ và save giữ nguyên.
(window.tuTienMods ??= []).push({
  id: 'son_ha_do',
  apiVersion: 1,
  boot(tt, mod) {
    const lop = tt.src?.['map/TileLayer']?.TileLayer;
    if (!lop) return console.warn('Sơn Hà Đồ: game đã đổi lớp nền bản đồ, giữ nền gốc.');
    const goc = lop.prototype.init;
    lop.prototype.init = function (...a) {
      // Bản đồ của mod khác có basePath riêng: để yên.
      if (this.basePath === '/map') this.fileUrl = (u) => mod.assetUrl(u.replace('/map/', 'ui/nen/'));
      return goc.apply(this, a);
    };
  },
});
