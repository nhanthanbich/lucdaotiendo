// Giảm lag & kích FPS cho Skill 3D (mod giam_lag_skill 1.0.0, gộp vào Họa Đồ Giám). Chạy cùng công tắc Skill 3D.
export function createOptimizer(mod) {
  const STORE_KEY = 'mod:giam_lag_skill:cfg_v1'; // giữ nguyên khóa: thiết lập đã lưu của người chơi không bị đổi
  const SKILL_PERF_KEY = 'mod:van_kiep_hoa_do_giam:vfx3d_perf_mode';
  const STYLE_ID = 'vk-giam-lag-skill-css';

  const isMobile = (() => {
    try {
      const ua = navigator.userAgent || '';
      const coarse = window.matchMedia?.('(pointer: coarse)')?.matches;
      return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (coarse && Math.min(innerWidth, innerHeight) <= 768);
    } catch (_) {
      return false;
    }
  })();

  const PRESETS = {
    nhe: {
      tatBlurCss: false,
      gonDropShadow: true,
      tatMsaa3d: true,
      kepShadowBlur: 3,
      donGpuKhiCast: true,
      kepDprMap: isMobile ? 1.5 : 0,
      ecoSkill3d: false,
    },
    muot: {
      tatBlurCss: true,
      gonDropShadow: true,
      tatMsaa3d: true,
      kepShadowBlur: 0,
      donGpuKhiCast: true,
      kepDprMap: isMobile ? 1.25 : 1.5,
      ecoSkill3d: true,
    },
    sieu_muot: {
      tatBlurCss: true,
      gonDropShadow: true,
      tatMsaa3d: true,
      kepShadowBlur: 0,
      donGpuKhiCast: true,
      kepDprMap: 1.0,
      ecoSkill3d: true,
    },
  };

  function loadCfg() {
    const defLevel = ['nhe', 'muot', 'sieu_muot'].includes(mod?.options?.muc) ? mod.options.muc : 'muot';
    const defSync = mod?.options?.dong_bo_skill3d !== false;
    const defFps = mod?.options?.hien_fps !== false;
    const base = {
      bat: mod?.options?.bat_giam_lag === true, // người mới mặc định tắt (không đụng đồ họa game); thiết lập đã lưu của người cũ giữ nguyên
      muc: defLevel,
      ...PRESETS[defLevel],
      ecoSkill3d: defSync ? PRESETS[defLevel].ecoSkill3d : false,
      hienFps: defFps,
    };
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (saved && typeof saved === 'object') return Object.assign(base, saved);
    } catch (_) {}
    return base;
  }

  let cfg = loadCfg();
  let ttRef = null;
  let origMapRes = null;
  let hooksInstalled = false;
  let needReloadForEco = false;

  function saveCfg() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cfg)); } catch (_) {}
  }

  function isModAuraCanvas(cv) {
    if (!cv || cv.tagName !== 'CANVAS') return false;
    if (cv.classList?.contains('cd-sam')) return true;
    const p = cv.parentElement;
    return !!(p && (
      p.classList.contains('hdg-hao-quang') ||
      p.classList.contains('hdg-hq-truoc') ||
      p.classList.contains('hdg-vong-sau') ||
      p.classList.contains('hdg-vong-truoc')
    ));
  }

  // Can thiệp sớm trước pha ready của Skill.zip: đồng bộ Eco, tắt MSAA thừa trên canvas Skill 3D, kẹp shadowBlur 2D
  function installEarlyHooks() {
    if (hooksInstalled) return;
    hooksInstalled = true;

    if (cfg.bat && cfg.ecoSkill3d) syncSkill3dPerf('eco');

    try {
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, attrs) {
        if (cfg.bat && cfg.tatMsaa3d && (type === 'webgl' || type === 'experimental-webgl') && this.classList?.contains('vk-hdg-vfx3d-canvas')) {
          const nextAttrs = Object.assign({}, attrs || {}, {
            antialias: false,
            powerPreference: isMobile ? 'default' : 'high-performance',
          });
          return origGetContext.call(this, type, nextAttrs);
        }
        return origGetContext.call(this, type, attrs);
      };
    } catch (_) {}

    // Kẹp shadowBlur riêng trên canvas hào quang/sấm sét của Họa Đồ Giám (không chạm vào game gốc)
    try {
      const desc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowBlur');
      if (desc && typeof desc.set === 'function') {
        Object.defineProperty(CanvasRenderingContext2D.prototype, 'shadowBlur', {
          configurable: true,
          enumerable: desc.enumerable,
          get: desc.get,
          set(v) {
            if (cfg.bat && isModAuraCanvas(this.canvas)) {
              const cap = cfg.kepShadowBlur ?? 0;
              return desc.set.call(this, Math.min(Number(v) || 0, cap));
            }
            return desc.set.call(this, v);
          },
        });
      }
    } catch (_) {}

    applyCss();
  }

  function syncSkill3dPerf(mode) {
    try {
      const cur = localStorage.getItem(SKILL_PERF_KEY);
      if (cur !== mode) {
        localStorage.setItem(SKILL_PERF_KEY, mode);
        // shortcut: Skill.zip giữ perfMode trong closure riêng nên đổi lúc đang chạy chỉ ăn ở lần tải lại kế tiếp
        if (ttRef) needReloadForEco = true;
      }
    } catch (_) {}
  }

  function buildCss() {
    if (!cfg.bat) return '';
    const rules = [
      // Cô lập layout sân đấu để tránh reflow toàn trang khi 4 MutationObserver cập nhật DOM
      '.san-khau { contain: layout style; }',
      '.vk-hdg-vfx3d-canvas { will-change: auto !important; }',
    ];

    if (cfg.gonDropShadow) {
      // Gỡ will-change: filter (thủ phạm ép GPU rasterize lại mỗi frame thở 2.5D) & gọn drop-shadow chồng tầng
      rules.push(`
        img[data-tbd-enemy-body="1"] {
          will-change: transform !important;
          filter: none !important;
        }
        img[data-tbd-pet-card="1"],
        img[data-tbd-pet-tier="1"],
        img[data-tbd-pet-tier="2"],
        img[data-tbd-enemy-body="1"][data-tbd-pet-tier="3"] {
          filter: none !important;
        }
        img[data-tbd-enemy-body="1"][data-tbd-pet-tier="4"] {
          filter: contrast(1.04) saturate(1.08) !important;
        }
        img[data-tbd-enemy-body="1"][data-tbd-pet-tier="5"] {
          filter: contrast(1.06) saturate(1.12) !important;
        }
        img[data-tbd-cond="khinh_thuong"] { filter: saturate(0.90) contrast(1.04) !important; }
        img[data-tbd-cond="trong_thuong"] { filter: saturate(0.68) brightness(0.92) contrast(1.08) sepia(0.16) !important; }
        img[data-tbd-cond="nguy_kich"] { filter: saturate(0.45) brightness(0.85) contrast(1.12) sepia(0.24) !important; }
      `);
    }

    if (cfg.tatBlurCss) {
      // Giữ nguyên viền màu, sương, họa tiết khung hệ tu — chỉ bỏ Gaussian blur động trên DOM
      rules.push(`
        .cd-suong, .cd-lan, .cd-may, .cd-mau-tham, .cd-may-set {
          filter: none !important;
        }
        .cd-vien {
          box-shadow: 0 0 4px 1px rgba(var(--c1), .75) !important;
        }
        .cd-toi .cd-vien {
          box-shadow: 0 0 4px 1px rgba(var(--c3), .85) !important;
        }
      `);
    }

    if (cfg.donGpuKhiCast) {
      // Khi đang tung Skill 3D, tạm dừng hoạt ảnh thở & vòng xoay phụ để dồn 100% khung hình cho chiêu 3D
      rules.push(`
        .san-khau.vk-hdg-3d-playing .cd-suong,
        .san-khau.vk-hdg-3d-playing .cd-suong-dai::before,
        .san-khau.vk-hdg-3d-playing .cd-suong-dai::after,
        .san-khau.vk-hdg-3d-playing .cd-lan,
        .san-khau.vk-hdg-3d-playing .cd-may,
        .san-khau.vk-hdg-3d-playing .cd-xoay::before,
        .san-khau.vk-hdg-3d-playing .cd-quy-dao {
          animation-play-state: paused !important;
        }
      `);
    }

    if (cfg.muc === 'sieu_muot') {
      // Máy rất yếu: ẩn lớp hào quang canvas phụ chỉ trong đúng nhịp chiêu 3D đang nổ (hết chiêu hiện lại ngay)
      rules.push(`
        .san-khau.vk-hdg-3d-playing .hdg-hao-quang,
        .san-khau.vk-hdg-3d-playing .hdg-hq-truoc,
        .san-khau.vk-hdg-3d-playing canvas.cd-sam {
          visibility: hidden !important;
        }
      `);
    }

    return rules.join('\n');
  }

  function applyCss() {
    if (typeof document === 'undefined') return;
    let st = document.getElementById(STYLE_ID);
    const css = buildCss();
    if (!css) {
      if (st) st.remove();
      return;
    }
    if (!st) {
      st = document.createElement('style');
      st.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(st);
    }
    st.textContent = css;
  }

  // Kẹp độ phân giải PixiJS trên màn hình Retina/Mobile DPR cao, không đổi nét vẽ bản đồ
  function applyMapResolution() {
    try {
      const renderer = ttRef?.map?.app?.renderer;
      if (!renderer || typeof renderer.resize !== 'function') return;
      if (origMapRes === null) origMapRes = renderer.resolution || window.devicePixelRatio || 1;

      const cap = cfg.bat && cfg.kepDprMap > 0 ? cfg.kepDprMap : 0;
      const target = cap > 0 ? Math.min(origMapRes, cap) : origMapRes;
      if (Math.abs((renderer.resolution || 1) - target) > 0.05) {
        renderer.resolution = target;
        const view = renderer.canvas || renderer.view;
        if (view) {
          const w = view.clientWidth || renderer.width;
          const h = view.clientHeight || renderer.height;
          if (w > 0 && h > 0) renderer.resize(w, h);
        }
        ttRef.map.requestRender?.();
      }
    } catch (_) {}
  }

  function applyAll() {
    saveCfg();
    applyCss();
    applyMapResolution();
    if (cfg.bat && cfg.ecoSkill3d) syncSkill3dPerf('eco');
    else if (cfg.bat && !cfg.ecoSkill3d) syncSkill3dPerf('auto'); // tắt hẳn Giảm Lag thì không đụng lựa chọn của người chơi
  }

  function setPreset(level) {
    if (!PRESETS[level]) return;
    cfg.muc = level;
    Object.assign(cfg, PRESETS[level]);
    applyAll();
  }

  // Bộ đo FPS siêu nhẹ (chỉ cập nhật chữ 1 lần/giây, tự nghỉ khi ẩn tab)
  function startFpsMeter(onSample) {
    let raf = 0;
    let frames = 0;
    let last = performance.now();
    const tick = (now) => {
      raf = 0;
      if (document.hidden) return;
      frames++;
      const dt = now - last;
      if (dt >= 1000) {
        const fps = Math.round((frames * 1000) / dt);
        frames = 0;
        last = now;
        onSample(fps);
      }
      raf = requestAnimationFrame(tick);
    };
    const onVis = () => {
      if (document.hidden) {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
      } else if (!raf) {
        frames = 0;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    if (!document.hidden) raf = requestAnimationFrame(tick);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (raf) cancelAnimationFrame(raf);
    };
  }

  function attachGame(tt, modHandle) {
    ttRef = tt;
    installEarlyHooks();
    applyAll();
    // Chờ bản đồ Pixi dựng xong rồi mới áp giới hạn DPR một lần
    setTimeout(applyMapResolution, 1200);

    const hasSkillMod = Array.isArray(tt.mods) && tt.mods.some((m) => m.id === 'van_kiep_hoa_do_giam');
    let latestFps = '--';
    let stopGlobalFps = null;

    // 1. Ô Dock siêu gọn trong nút nổi "Mod" (có thể ghim ra góc màn hình)
    const dock = modHandle.ui.addDock({
      id: 'fps_meter',
      title: 'FPS',
      mount(el) {
        const kit = modHandle.ui.kit;
        const box = document.createElement('div');
        box.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:130px';
        const status = kit.badge({ text: `${latestFps} FPS`, tone: 'green', variant: 'soft' });
        const openBtn = kit.button({ text: 'Chỉnh', kind: 'flat', size: 'xs', onClick: () => modHandle.ui.openPanel('giam_lag') });
        box.append(status, openBtn);
        el.append(box);
        const stop = startFpsMeter((fps) => {
          latestFps = String(fps);
          const tone = fps >= 50 ? 'green' : fps >= 30 ? 'gold' : 'red';
          status.update({ text: `${fps} FPS`, tone });
          dock.setValue(`${fps} FPS`);
        });
        return stop;
      },
    });

    if (cfg.hienFps) {
      stopGlobalFps = startFpsMeter((fps) => {
        latestFps = String(fps);
        dock.setValue(`${fps} FPS`);
      });
    } else {
      dock.setValue(cfg.bat ? cfg.muc.toUpperCase() : 'Tắt');
    }

    // 2. Bảng cài đặt tích hợp chuẩn giao diện giấy-mực của game bằng ui.kit
    modHandle.ui.addPanel({
      id: 'giam_lag',
      title: 'Giảm Lag & Kích FPS',
      mount(el) {
        const kit = modHandle.ui.kit;
        const wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px';

        const fpsRow = kit.row({ label: 'Khung hình hiện tại', value: `${latestFps} FPS` });
        const envRow = kit.row({
          label: 'Thiết bị / Họa Đồ Giám',
          value: `${isMobile ? 'Mobile' : 'PC'} · ${hasSkillMod ? 'Đã nhận Skill 3D' : 'Chưa bật Họa Đồ Giám'}`,
        });

        const swMaster = kit.toggle({
          label: 'Bật tối ưu giảm lag (giữ nguyên đồ họa)',
          checked: cfg.bat,
          onChange: (on) => {
            cfg.bat = on;
            applyAll();
            syncUi();
            tt.ui.toast(on ? 'Đã bật Giảm Lag & Kích FPS' : 'Đã tắt Giảm Lag (trả mặc định)');
          },
        });

        const segPreset = kit.segmented({
          options: [
            { value: 'nhe', label: 'Nhẹ' },
            { value: 'muot', label: 'Mượt' },
            { value: 'sieu_muot', label: 'Siêu mượt' },
          ],
          value: cfg.muc,
          size: 'sm',
          block: true,
          onChange: (v) => {
            cfg.bat = true;
            setPreset(v);
            syncUi();
          },
        });

        const swShadow = kit.toggle({
          label: 'Bỏ bóng đổ đa tầng trên nhân vật & quái đang thở',
          checked: cfg.gonDropShadow,
          onChange: (v) => { cfg.gonDropShadow = v; applyAll(); },
        });
        const swBlur = kit.toggle({
          label: 'Bỏ làm mờ Gaussian trên khung hệ tu (giữ nguyên màu)',
          checked: cfg.tatBlurCss,
          onChange: (v) => { cfg.tatBlurCss = v; applyAll(); },
        });
        const swAura = kit.toggle({
          label: 'Tắt nhòe shadowBlur trên canvas sấm sét / hào quang',
          checked: cfg.kepShadowBlur === 0,
          onChange: (v) => { cfg.kepShadowBlur = v ? 0 : 3; applyAll(); },
        });
        const swCast = kit.toggle({
          label: 'Dồn GPU cho Skill 3D khi xuất chiêu',
          checked: cfg.donGpuKhiCast,
          onChange: (v) => { cfg.donGpuKhiCast = v; applyAll(); },
        });
        const swEco = kit.toggle({
          label: 'Đồng bộ Skill 3D sang chế độ Tiết kiệm (Eco)',
          checked: cfg.ecoSkill3d,
          onChange: (v) => { cfg.ecoSkill3d = v; applyAll(); syncUi(); },
        });
        const swMap = kit.toggle({
          label: 'Giảm vẽ thừa độ phân giải bản đồ (Retina / Mobile)',
          checked: cfg.kepDprMap > 0,
          onChange: (v) => { cfg.kepDprMap = v ? (isMobile ? 1.25 : 1.5) : 0; applyAll(); },
        });

        const note = kit.text({
          text: 'Áp dụng tức thì cho CSS, Canvas hào quang và bản đồ. Riêng tắt MSAA & chế độ Eco của Skill 3D ăn trọn vẹn sau khi tải lại trang.',
          variant: 'hint',
          block: true,
        });

        const actions = kit.actionBar({
          buttons: [
            {
              text: 'Tải lại áp dụng tối đa',
              kind: 'primary',
              size: 'sm',
              onClick: () => location.reload(),
            },
            {
              text: 'Mặc định theo máy',
              kind: 'flat',
              size: 'sm',
              onClick: () => {
                cfg.bat = true;
                setPreset(isMobile ? 'sieu_muot' : 'muot');
                syncUi();
                tt.ui.toast('Đã đặt lại mức tối ưu phù hợp máy.');
              },
            },
          ],
        });

        function syncUi() {
          swMaster.update({ checked: cfg.bat });
          segPreset.update({ value: cfg.muc, disabled: !cfg.bat });
          swShadow.update({ checked: cfg.gonDropShadow, disabled: !cfg.bat });
          swBlur.update({ checked: cfg.tatBlurCss, disabled: !cfg.bat });
          swAura.update({ checked: cfg.kepShadowBlur === 0, disabled: !cfg.bat });
          swCast.update({ checked: cfg.donGpuKhiCast, disabled: !cfg.bat });
          swEco.update({ checked: cfg.ecoSkill3d, disabled: !cfg.bat });
          swMap.update({ checked: cfg.kepDprMap > 0, disabled: !cfg.bat });
          note.update({
            text: needReloadForEco
              ? 'Đã ghi cấu hình Eco cho Skill 3D — bấm "Tải lại áp dụng tối đa" để WebGL khởi tạo nhẹ nhất.'
              : 'Giữ nguyên toàn bộ hình ảnh nhân vật, quái, 2.5D và 576 Skill 3D. Chỉ cắt bỏ các lớp vẽ ngầm gây tụt FPS.',
          });
        }

        wrap.append(
          fpsRow,
          envRow,
          kit.section({ title: 'Chế độ nhanh' }),
          swMaster,
          segPreset,
          kit.section({ title: 'Tùy chỉnh chi tiết' }),
          swShadow,
          swBlur,
          swAura,
          swCast,
          swEco,
          swMap,
          note,
          actions,
        );
        el.append(wrap);
        syncUi();

        const stopPanelFps = startFpsMeter((fps) => {
          latestFps = String(fps);
          fpsRow.update({ value: `${fps} FPS` });
        });
        return () => stopPanelFps();
      },
    });

    modHandle.log(`Đã nạp Giảm Lag & Kích FPS (${isMobile ? 'Mobile' : 'PC'}, mức: ${cfg.muc}, Họa Đồ Giám: ${hasSkillMod ? 'có' : 'không'})`);
    return () => { if (stopGlobalFps) stopGlobalFps(); };
  }

  return { installEarlyHooks, attachGame };
}
