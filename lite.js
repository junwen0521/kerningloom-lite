/*!
 * KerningLoom Lite (Free Browser Edition) — Lite gating layer on top of the KerningLoom app.
 * Free: 6 presets (Royal Gold, Dragon Fire, CRT Phosphor Green, Neon Sunset Chrome, Cyber Neon Cyan, Cozy Cocoa —
 *       one from each of the 6 original glyph families, covering all 4 categories), 1x scale,
 *       Live Game-Text Sandbox, Atlas Inspector with glyph bounding boxes, Atlas PNG + JSON Metrics export at 1x.
 * Pro:  the other 18 presets, 2x/3x/4x scales, BMFont .fnt / .fnt.xml, Export Complete Font Pack (.zip),
 *       .fontloom.json import/export, Unity 2022.3 LTS+ CustomFont (.fontsettings) tool.
 * Copyright (c) 2026 Zhang Jun Wen
 */
(function () {
  'use strict';
  var App = window.KerningLoomApp;
  var K = window.KerningLoom;
  var $ = function (id) { return document.getElementById(id); };
  var FREE = ['Royal Gold', 'Dragon Fire', 'CRT Phosphor Green', 'Neon Sunset Chrome', 'Cyber Neon Cyan', 'Cozy Cocoa'];
  var FREE_SCALE = 1;
  // GUMROAD_URL_SWAP: placeholder store link; replace with the KerningLoom Pro product URL.
  var PRO_URL = 'https://wuyoung.gumroad.com/';

  function isFreeIndex(i) {
    var p = K.PRESETS[i];
    return !!p && FREE.indexOf(p.name) >= 0;
  }
  function badge() {
    var s = document.createElement('span');
    s.className = 'pro-badge'; s.textContent = 'PRO';
    return s;
  }

  // ------------------------------------------------------------ modal
  var modal = $('proModal');
  var lastFocus = null;
  function openModal(reason) {
    lastFocus = document.activeElement;
    $('proModalReason').textContent = reason || 'This feature is part of KerningLoom Pro.';
    modal.hidden = false;
    $('modalCta').focus();
  }
  function closeModal() {
    modal.hidden = true;
    if (lastFocus && lastFocus.focus && lastFocus !== document.body) { try { lastFocus.focus(); } catch (e) {} }
  }
  $('proModalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  // ------------------------------------------------------------ presets
  // The app builds the preset list on DOMContentLoaded, which fires after this script.
  function decoratePresets() {
    document.querySelectorAll('#presetList .preset').forEach(function (d) {
      var i = Number(d.dataset.index);
      if (isFreeIndex(i)) { d.classList.add('free-preset'); return; }
      d.classList.add('pro-preset');
      if (!d.querySelector('.pro-badge')) d.appendChild(badge());
    });
  }
  decoratePresets();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', decoratePresets);
  new MutationObserver(decoratePresets).observe($('presetList'), { childList: true });
  // Capture phase: runs before the app's own click handler on each preset row.
  $('presetList').addEventListener('click', function (e) {
    var d = e.target.closest('.preset');
    if (!d) return;
    var i = Number(d.dataset.index);
    if (!isFreeIndex(i)) {
      e.stopPropagation(); e.preventDefault();
      openModal('"' + K.PRESETS[i].name + '" is a Pro preset. Lite includes 6 free presets: ' + FREE.join(', ') + '.');
    }
  }, true);

  // ------------------------------------------------------------ scale (Lite is fixed at 1x)
  var scaleSel = $('scaleSel');
  Array.prototype.forEach.call(scaleSel.options, function (o) {
    if (Number(o.value) !== FREE_SCALE) { o.textContent = o.value + 'x  (PRO)'; o.classList.add('pro-opt'); }
  });
  function forceScale1() {
    if (App.state.scale !== FREE_SCALE) {
      var s = {}; for (var k in App.state) s[k] = App.state[k];
      s.scale = FREE_SCALE;
      App.setState(s);
    }
    scaleSel.value = String(FREE_SCALE);
  }
  function gateScale(e) {
    var v = Number(scaleSel.value);
    if (v === FREE_SCALE) return;
    e.stopImmediatePropagation(); e.preventDefault();
    forceScale1();
    openModal(v + 'x scale is a Pro feature. Lite renders and exports at 1x.');
  }
  scaleSel.addEventListener('change', gateScale, true);
  scaleSel.addEventListener('input', gateScale, true);
  // Selecting a preset keeps the current scale; keep Lite at 1x regardless.
  $('presetList').addEventListener('click', function () { setTimeout(forceScale1, 0); });
  forceScale1();

  // ------------------------------------------------------------ free exports guard (never above 1x)
  ['btnPng', 'btnJson'].forEach(function (id) {
    $(id).addEventListener('click', function (e) {
      if (App.state.scale !== FREE_SCALE) {
        e.stopImmediatePropagation(); e.preventDefault();
        forceScale1();
        openModal('Exporting above 1x is a Pro feature. Lite exports Atlas PNG and JSON Metrics at 1x.');
      }
    }, true);
  });

  // ------------------------------------------------------------ Pro buttons
  function gateButton(id, reason) {
    var b = $(id);
    if (!b) return;
    b.classList.add('pro-btn');
    if (!b.querySelector('.pro-badge')) b.appendChild(badge());
    b.addEventListener('click', function (e) {
      e.stopImmediatePropagation(); e.preventDefault();
      openModal(reason);
    }, true);
  }
  gateButton('btnZip', 'Export Complete Font Pack (.zip) — atlas PNG, BMFont .fnt, BMFont .fnt.xml, JSON metrics, canvas snippet and .fontloom.json recipe — is a Pro feature. Lite includes free Atlas PNG and JSON Metrics export at 1x.');
  gateButton('btnFnt', 'AngelCode BMFont .fnt export is a Pro feature. Lite includes free Atlas PNG and JSON Metrics export at 1x.');
  gateButton('btnXml', 'AngelCode BMFont .fnt.xml export is a Pro feature. Lite includes free Atlas PNG and JSON Metrics export at 1x.');
  gateButton('btnRecipe', 'Saving .fontloom.json recipes is a Pro feature.');
  gateButton('btnLoad', 'Loading .fontloom.json recipes is a Pro feature.');
  gateButton('btnUnityFont', 'The Unity CustomFont Builder (Unity 2022.3 LTS+, one-click .fontsettings + Material from your font atlas) is included with KerningLoom Pro.');
  // Belt and braces: the hidden file input can never open a picker in Lite.
  $('fileRecipe').addEventListener('click', function (e) { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  $('fileRecipe').disabled = true;

  window.KerningLoomLite = { FREE: FREE, FREE_SCALE: FREE_SCALE, PRO_URL: PRO_URL, isFreeIndex: isFreeIndex, openModal: openModal, closeModal: closeModal };
})();
