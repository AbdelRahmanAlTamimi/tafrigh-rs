/* @ds-bundle: {"format":4,"namespace":"Tafrigh","components":[{"name":"Button"},{"name":"Badge"},{"name":"Notice"},{"name":"ProgressBar"},{"name":"Spinner"},{"name":"Steps"},{"name":"Dropzone"},{"name":"Card"},{"name":"JobStatus"},{"name":"CueList"},{"name":"ToolRow"},{"name":"SiteHeader"},{"name":"SiteFooter"},{"name":"Hero"},{"name":"Ornament"},{"name":"Icon"},{"name":"Field"},{"name":"Switch"},{"name":"ChoiceCards"},{"name":"FormatChips"},{"name":"RunItem"},{"name":"RunSummary"},{"name":"LogPane"},{"name":"CommandPreview"}]} */
(function () {
  'use strict';
  var React = window.React;

  var ICONS = {
    "upload": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5\"/></g>"
    },
    "free": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M21 11.25v8.25a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 1 0 9.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1 1 14.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z\"/></g>"
    },
    "private": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z\"/></g>"
    },
    "arabic": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"m10.5 21 5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 0 1 6-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 0 1-3.827-5.802\"/></g>"
    },
    "transcript": {
      "vb": "0 0 20 20",
      "size": 20,
      "body": "<g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M4.5 2A1.5 1.5 0 0 0 3 3.5v13A1.5 1.5 0 0 0 4.5 18h11a1.5 1.5 0 0 0 1.5-1.5V7.621a1.5 1.5 0 0 0-.44-1.06l-4.12-4.122A1.5 1.5 0 0 0 11.378 2H4.5Zm2.25 8.5a.75.75 0 0 0 0 1.5h6.5a.75.75 0 0 0 0-1.5h-6.5Zm0 3a.75.75 0 0 0 0 1.5h6.5a.75.75 0 0 0 0-1.5h-6.5Z\" clip-rule=\"evenodd\"/></g>"
    },
    "done": {
      "vb": "0 0 20 20",
      "size": 20,
      "body": "<g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z\" clip-rule=\"evenodd\"/></g>"
    },
    "failed": {
      "vb": "0 0 20 20",
      "size": 20,
      "body": "<g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z\" clip-rule=\"evenodd\"/></g>"
    },
    "waiting": {
      "vb": "0 0 20 20",
      "size": 20,
      "body": "<g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 0 0 0-1.5h-3.25V5Z\" clip-rule=\"evenodd\"/></g>"
    },
    "warning": {
      "vb": "0 0 20 20",
      "size": 20,
      "body": "<g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z\" clip-rule=\"evenodd\"/></g>"
    },
    "lock": {
      "vb": "0 0 20 20",
      "size": 20,
      "body": "<g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z\" clip-rule=\"evenodd\"/></g>"
    },
    "info": {
      "vb": "0 0 20 20",
      "size": 20,
      "body": "<g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9Z\" clip-rule=\"evenodd\"/></g>"
    },
    "check": {
      "vb": "0 0 16 16",
      "size": 16,
      "body": "<g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z\" clip-rule=\"evenodd\"/></g>"
    },
    "download": {
      "vb": "0 0 16 16",
      "size": 16,
      "body": "<g fill=\"currentColor\"><path d=\"M8.75 2.75a.75.75 0 0 0-1.5 0v5.69L5.03 6.22a.75.75 0 0 0-1.06 1.06l3.5 3.5a.75.75 0 0 0 1.06 0l3.5-3.5a.75.75 0 0 0-1.06-1.06L8.75 8.44V2.75Z\"/><path d=\"M3.5 9.75a.75.75 0 0 0-1.5 0v1.5A2.75 2.75 0 0 0 4.75 14h6.5A2.75 2.75 0 0 0 14 11.25v-1.5a.75.75 0 0 0-1.5 0v1.5c0 .69-.56 1.25-1.25 1.25h-6.5c-.69 0-1.25-.56-1.25-1.25v-1.5Z\"/></g>"
    },
    "forward": {
      "vb": "0 0 16 16",
      "size": 16,
      "body": "<g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M2 8a.75.75 0 0 1 .75-.75h8.69L8.22 4.03a.75.75 0 0 1 1.06-1.06l4.5 4.5a.75.75 0 0 1 0 1.06l-4.5 4.5a.75.75 0 0 1-1.06-1.06l3.22-3.22H2.75A.75.75 0 0 1 2 8Z\" clip-rule=\"evenodd\"/></g>"
    },
    "translate": {
      "vb": "0 0 16 16",
      "size": 16,
      "body": "<g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M11 5a.75.75 0 0 1 .688.452l3.25 7.5a.75.75 0 1 1-1.376.596L12.89 12H9.109l-.67 1.548a.75.75 0 1 1-1.377-.596l3.25-7.5A.75.75 0 0 1 11 5Zm-1.24 5.5h2.48L11 7.636 9.76 10.5ZM5 1a.75.75 0 0 1 .75.75v1.261a25.27 25.27 0 0 1 2.598.211.75.75 0 1 1-.2 1.487c-.22-.03-.44-.056-.662-.08A12.939 12.939 0 0 1 5.92 8.058c.237.304.488.595.752.873a.75.75 0 0 1-1.086 1.035A13.075 13.075 0 0 1 5 9.307a13.068 13.068 0 0 1-2.841 2.546.75.75 0 0 1-.827-1.252A11.566 11.566 0 0 0 4.08 8.057a12.991 12.991 0 0 1-.554-.938.75.75 0 1 1 1.323-.707c.049.09.099.181.15.271.388-.68.708-1.405.952-2.164a23.941 23.941 0 0 0-4.1.19.75.75 0 0 1-.2-1.487c.853-.114 1.72-.185 2.598-.211V1.75A.75.75 0 0 1 5 1Z\" clip-rule=\"evenodd\"/></g>"
    },
    "code": {
      "vb": "0 0 16 16",
      "size": 16,
      "body": "<g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M4.78 4.97a.75.75 0 0 1 0 1.06L2.81 8l1.97 1.97a.75.75 0 1 1-1.06 1.06l-2.5-2.5a.75.75 0 0 1 0-1.06l2.5-2.5a.75.75 0 0 1 1.06 0ZM11.22 4.97a.75.75 0 0 0 0 1.06L13.19 8l-1.97 1.97a.75.75 0 1 0 1.06 1.06l2.5-2.5a.75.75 0 0 0 0-1.06l-2.5-2.5a.75.75 0 0 0-1.06 0ZM8.856 2.008a.75.75 0 0 1 .636.848l-1.5 10.5a.75.75 0 0 1-1.484-.212l1.5-10.5a.75.75 0 0 1 .848-.636Z\" clip-rule=\"evenodd\"/></g>"
    },
    "telegram": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m22 2-7 20-4-9-9-4Z\"/><path d=\"M22 2 11 13\"/></g>"
    },
    "youtube": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17\"/><path d=\"m10 15 5-3-5-3z\"/></g>"
    },
    "x": {
      "vb": "0 0 1200 1227",
      "size": 20,
      "body": "<g fill=\"currentColor\"><path d=\"M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z\"/></g>"
    },
    "facebook": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z\"/></g>"
    },
    "github": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4\"/><path d=\"M9 18c-4.51 2-5-2-7-2\"/></g>"
    },
    "mail": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\"/><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/></g>"
    },
    "skip": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"5 4 15 12 5 20 5 4\"/><line x1=\"19\" x2=\"19\" y1=\"5\" y2=\"19\"/></g>"
    },
    "folder": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/></g>"
    },
    "link": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\"/><path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\"/></g>"
    },
    "terminal": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"4 17 10 11 4 5\"/><line x1=\"12\" x2=\"20\" y1=\"19\" y2=\"19\"/></g>"
    },
    "copy": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/></g>"
    },
    "play": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"6 3 20 12 6 21 6 3\"/></g>"
    },
    "sliders": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"21\" x2=\"14\" y1=\"4\" y2=\"4\"/><line x1=\"10\" x2=\"3\" y1=\"4\" y2=\"4\"/><line x1=\"21\" x2=\"12\" y1=\"12\" y2=\"12\"/><line x1=\"8\" x2=\"3\" y1=\"12\" y2=\"12\"/><line x1=\"21\" x2=\"16\" y1=\"20\" y2=\"20\"/><line x1=\"12\" x2=\"3\" y1=\"20\" y2=\"20\"/><line x1=\"14\" x2=\"14\" y1=\"2\" y2=\"6\"/><line x1=\"8\" x2=\"8\" y1=\"10\" y2=\"14\"/><line x1=\"16\" x2=\"16\" y1=\"18\" y2=\"22\"/></g>"
    },
    "cpu": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect width=\"16\" height=\"16\" x=\"4\" y=\"4\" rx=\"2\"/><rect width=\"6\" height=\"6\" x=\"9\" y=\"9\" rx=\"1\"/><path d=\"M15 2v2\"/><path d=\"M15 20v2\"/><path d=\"M2 15h2\"/><path d=\"M2 9h2\"/><path d=\"M20 15h2\"/><path d=\"M20 9h2\"/><path d=\"M9 2v2\"/><path d=\"M9 20v2\"/></g>"
    },
    "cloud": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z\"/></g>"
    },
    "captions": {
      "vb": "0 0 24 24",
      "size": 24,
      "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect width=\"18\" height=\"14\" x=\"3\" y=\"5\" rx=\"2\" ry=\"2\"/><path d=\"M7 15h4M15 15h2M7 11h2M13 11h4\"/></g>"
    }
  };

  var h = React.createElement;
  var Fragment = React.Fragment;

  function cx() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) if (arguments[i]) out.push(arguments[i]);
    return out.join(' ');
  }
  function omit(props, keys) {
    var out = {};
    for (var k in props) if (keys.indexOf(k) < 0) out[k] = props[k];
    return out;
  }
  function assign(a, b) { for (var k in b) a[k] = b[k]; return a; }

  /* Icon: Heroicons and Lucide paths inline, drawn in currentColor. */
  function Icon(p) {
    var d = ICONS[p.name];
    if (!d) return null;
    var size = p.size || d.size;
    var props = {
      className: cx('tf-icon', p.className),
      viewBox: d.vb,
      width: size,
      height: size,
      focusable: 'false',
      dangerouslySetInnerHTML: { __html: d.body }
    };
    if (p.title) { props.role = 'img'; props['aria-label'] = p.title; } else { props['aria-hidden'] = 'true'; }
    return h('svg', props);
  }

  function Spinner(p) {
    return h('span', { className: cx('tf-spinner', p && p.className), role: p && p.label ? 'status' : undefined, 'aria-label': p && p.label, 'aria-hidden': p && p.label ? undefined : 'true' });
  }

  function Ornament(p) {
    return h('svg', { className: cx('tf-ornament', p && p.className), viewBox: '0 0 144 12', 'aria-hidden': 'true', focusable: 'false' },
      h('path', { d: 'M0 6h60M84 6h60', stroke: 'currentColor', fill: 'none' }),
      h('path', { d: 'M72 1l5 5-5 5-5-5z', fill: 'currentColor' }),
      h('circle', { cx: 63, cy: 6, r: 1, fill: 'currentColor' }),
      h('circle', { cx: 81, cy: 6, r: 1, fill: 'currentColor' }));
  }

  function Button(p) {
    var variant = p.variant || 'secondary';
    var Tag = p.href ? 'a' : 'button';
    var props = omit(p, ['variant', 'size', 'block', 'icon', 'iconEnd', 'className', 'children']);
    props.className = cx('tf-btn', 'tf-btn--' + variant, p.size === 'sm' && 'tf-btn--sm', p.block && 'tf-btn--block', p.className);
    if (Tag === 'button' && !props.type) props.type = 'button';
    var end = p.iconEnd ? h('span', { className: p.iconEnd === 'forward' ? 'tf-forward' : undefined, style: { display: 'flex' } }, h(Icon, { name: p.iconEnd, size: 16 })) : null;
    return h(Tag, props, p.icon ? h(Icon, { name: p.icon, size: 16 }) : null, p.children, end);
  }

  function Badge(p) {
    if (!p.tone) return h('span', { className: cx('tf-badge', p.className) }, p.children);
    var icons = { success: 'check', danger: 'failed', warning: 'warning', neutral: null };
    var name = p.icon === undefined ? icons[p.tone] : p.icon;
    return h('span', { className: cx('tf-badge--status', 'tf-badge--' + p.tone, p.className) }, name ? h(Icon, { name: name, size: p.tone === 'success' ? 14 : 16 }) : null, p.children);
  }

  function Notice(p) {
    var tone = p.tone || 'warning';
    var icons = { warning: 'warning', danger: 'failed', info: 'info', success: 'done' };
    return h('div', { className: cx('tf-notice', tone !== 'warning' && 'tf-notice--' + tone, p.className), role: tone === 'danger' ? 'alert' : undefined },
      h(Icon, { name: p.icon || icons[tone], size: 20 }),
      h('div', { className: 'tf-notice-body' }, p.title ? h('p', { className: 'tf-notice-title' }, p.title) : null, p.children));
  }

  function ProgressBar(p) {
    var max = p.max || 100;
    var props = { className: 'tf-progress', max: max, 'aria-label': p.label || p.ariaLabel || 'Progress' };
    if (p.value != null) props.value = p.value;
    if (p.tone) props['data-tone'] = p.tone;
    return h('div', { className: cx('tf-progress-wrap', p.className) },
      h('progress', props),
      (p.label || p.meta) ? h('div', { className: 'tf-progress-meta' }, h('span', null, p.label), h('span', null, p.meta)) : null);
  }

  function Card(p) {
    var Tag = p.as || 'div';
    return h(Tag, assign(omit(p, ['as', 'compact', 'className', 'children']), { className: cx('tf-card', p.compact && 'tf-card--compact', p.className) }), p.children);
  }

  function Steps(p) {
    var steps = p.steps || [];
    return h('ol', { className: cx('tf-steps', p.className), role: 'list', 'aria-label': p.label, style: { '--tf-steps': steps.length } },
      steps.map(function (label, i) {
        var state = i < p.current ? 'done' : i === p.current ? (p.failed ? 'failed' : 'current') : 'upcoming';
        return h('li', { key: i, className: 'tf-step', 'data-state': state, 'aria-current': i === p.current ? 'step' : undefined },
          h('span', { className: 'tf-step-marker' }, i < p.current ? h(Icon, { name: 'check', size: 16 }) : String(i + 1)),
          h('span', null, label));
      }));
  }

  function Dropzone(p) {
    var chosen = !!p.fileName;
    return h('div', { className: cx('tf-dropzone', p.className), 'data-state': p.invalid ? 'invalid' : undefined },
      h('input', {
        type: 'file', accept: p.accept, multiple: p.multiple, disabled: p.disabled, 'aria-label': p.label || p.title,
        webkitdirectory: p.directory ? '' : undefined,
        onChange: function (e) { if (p.onFiles) p.onFiles(Array.prototype.slice.call(e.target.files)); }
      }),
      h('span', { className: 'tf-dropzone-icon' }, h(Icon, { name: p.icon || 'upload', size: 24 })),
      h('p', { className: 'tf-dropzone-title' }, p.title),
      p.hint ? h('p', { className: 'tf-dropzone-hint' }, p.hint) : null,
      h('p', Object.assign({ className: 'tf-file-name' }, chosen ? { 'data-chosen': '' } : {}), chosen ? p.fileName : p.noFile));
  }

  function JobStatus(p) {
    var state = p.state || 'running';
    var icons = { waiting: 'waiting', running: 'transcript', done: 'done', failed: 'failed' };
    return h('div', { className: cx(p.bare ? 'tf-job--bare' : 'tf-card tf-job', p.className), 'data-state': state },
      h('div', { className: 'tf-job-heading' },
        h('span', { className: 'tf-job-icon' }, h(Icon, { name: icons[state], size: 20 })),
        h('p', { className: 'tf-status', role: 'status' }, p.status),
        p.percent != null ? h('span', { className: 'tf-percent' }, p.percentLabel || (p.percent + '%')) : null),
      (state === 'running' || state === 'waiting') && p.percent != null ? h('progress', { className: 'tf-progress', max: 100, value: p.percent, 'aria-label': p.status }) : null,
      p.keepOpen ? h('p', { className: 'tf-keep-open' }, h(Icon, { name: 'warning', size: 20 }), h('span', null, p.keepOpen)) : null,
      p.children);
  }

  function CueList(p) {
    return h('section', { className: p.className },
      p.title ? h('h3', { className: 'tf-transcript-title' }, p.title) : null,
      h('ol', { className: 'tf-cues', role: 'list', tabIndex: 0, 'aria-label': p.title, style: p.maxHeight ? { maxHeight: p.maxHeight } : undefined },
        (p.cues || []).map(function (cue, i) {
          return h('li', { key: i, className: 'tf-cue' },
            h('p', null, h('span', { className: 'tf-cue-number' }, String(i + 1)), h('bdi', { className: 'tf-cue-time', dir: 'ltr' }, cue.start + ' --> ' + cue.end)),
            cue.text ? h('p', { className: 'tf-cue-text' }, cue.text) : h('p', { className: 'tf-cue-text', 'data-empty': '' }, p.emptyLabel || '…'));
        })));
  }

  function ToolRow(p) {
    return h('li', null,
      h('a', { className: 'tf-tool', href: p.href || '#' },
        h('h3', { className: 'tf-tool-name' }, p.name),
        h('p', { className: 'tf-tool-description' }, p.description),
        p.from || p.to ? h('p', { className: 'tf-tool-formats' }, h('span', { className: 'tf-badge' }, p.from), h('span', { className: 'tf-forward', style: { display: 'flex' } }, h(Icon, { name: 'forward', size: 16 })), h('span', { className: 'tf-badge' }, p.to)) : null,
        h('p', { className: 'tf-tool-action' }, h('span', null, p.action), h('span', { className: 'tf-forward', style: { display: 'flex' } }, h(Icon, { name: 'forward', size: 16 })))));
  }

  function SiteHeader(p) {
    return h('header', { className: cx('tf-header', p.className) },
      h('div', { className: 'tf-container tf-header-inner' },
        h('a', { className: 'tf-brand', href: p.href || '#', 'aria-label': p.homeLabel }, p.logoSrc ? h('img', { className: 'tf-brand-logo', src: p.logoSrc, alt: '', width: 40, height: 40 }) : null, h('span', { className: 'tf-brand-name' }, p.name)),
        p.languageLabel ? h('button', { type: 'button', className: 'tf-pill', onClick: p.onLanguage, lang: p.languageCode }, h(Icon, { name: 'translate', size: 16 }), h('span', null, p.languageLabel)) : null,
        p.actions || null));
  }

  function SiteFooter(p) {
    return h('footer', { className: cx('tf-footer', p.className) },
      h('div', { className: 'tf-container tf-footer-inner' },
        h('p', null, h('span', { className: 'tf-brand-name' }, p.name), p.text),
        p.links && p.links.length ? h('ul', { className: 'tf-social', role: 'list', 'aria-label': p.linksLabel }, p.links.map(function (l, i) {
          return h('li', { key: i }, h('a', { href: l.href || '#', title: l.label, 'aria-label': l.label }, h(Icon, { name: l.icon, size: 20 })));
        })) : null,
        p.sourceLabel ? h('a', { className: 'tf-footer-link', href: p.sourceHref || '#' }, h(Icon, { name: 'code', size: 16 }), h('span', null, p.sourceLabel)) : null));
  }

  function Hero(p) {
    var tool = p.variant === 'tool';
    return h('section', { className: cx(tool ? 'tf-title' : 'tf-hero', p.className) },
      h('div', { className: 'tf-container' },
        p.crumb ? h('p', { className: 'tf-crumbs' }, h('a', { href: p.crumbHref || '#' }, p.crumb)) : null,
        h('h1', null, p.title),
        p.lead ? h('p', { className: 'tf-lead' }, p.lead) : null,
        p.ornament === false ? null : h(Ornament, null),
        p.highlights && p.highlights.length ? h('ul', { className: 'tf-highlights', role: 'list' }, p.highlights.map(function (x, i) { return h('li', { key: i }, h(Icon, { name: x.icon, size: 24 }), h('span', null, x.label)); })) : null));
  }

  function Field(p) {
    var uid = React.useId();
    var id = p.id || ('tf-' + uid.replace(/:/g, ''));
    var As = p.as || 'input';
    var hintId = p.hint ? id + '-hint' : undefined;
    var errId = p.error ? id + '-err' : undefined;
    var describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
    var props = omit(p, ['as', 'label', 'hint', 'error', 'mono', 'children', 'className', 'id']);
    props.id = id;
    props.className = cx('tf-input', p.mono && 'tf-input--mono');
    props['aria-describedby'] = describedBy;
    if (p.error) props['aria-invalid'] = 'true';
    if (As === 'input' && !props.type) props.type = 'text';
    return h('div', { className: cx('tf-field', p.className) },
      p.label ? h('label', { className: 'tf-label', htmlFor: id }, p.label) : null,
      h(As, props, p.children),
      p.hint ? h('p', { className: 'tf-hint', id: hintId }, p.hint) : null,
      p.error ? h('p', { className: 'tf-field-error', id: errId, role: 'alert' }, h(Icon, { name: 'failed', size: 16 }), h('span', null, p.error)) : null);
  }

  function Switch(p) {
    return h('label', { className: cx('tf-switch', p.className) },
      h('span', { className: 'tf-switch-wrap' },
        h('input', { type: 'checkbox', role: 'switch', checked: p.checked, defaultChecked: p.defaultChecked, disabled: p.disabled, onChange: p.onChange ? function (e) { p.onChange(e.target.checked); } : undefined }),
        h('span', { className: 'tf-switch-track', 'aria-hidden': 'true' })),
      h('span', { className: 'tf-switch-text' }, h('span', { className: 'tf-label' }, p.label), p.hint ? h('span', { className: 'tf-hint' }, p.hint) : null));
  }

  function ChoiceCards(p) {
    var name = p.name || 'choice';
    var st = React.useState(p.defaultValue);
    var value = p.value !== undefined ? p.value : st[0];
    function pick(v) { if (p.value === undefined) st[1](v); if (p.onChange) p.onChange(v); }
    return h('fieldset', { className: cx('tf-fieldset', p.className) },
      p.legend ? h('legend', { className: 'tf-legend' }, p.legend) : null,
      h('div', { className: 'tf-choices' }, (p.options || []).map(function (o) {
        return h('label', { key: o.value, className: 'tf-choice' },
          h('input', { type: 'radio', name: name, value: o.value, checked: value === o.value, disabled: o.disabled, onChange: function () { pick(o.value); } }),
          h('span', { className: 'tf-choice-head' }, o.icon ? h(Icon, { name: o.icon, size: 20 }) : null, h('span', { className: 'tf-choice-title' }, o.title), h(Icon, { name: 'done', size: 20, className: 'tf-choice-check' })),
          o.description ? h('span', { className: 'tf-choice-desc' }, o.description) : null,
          o.badge ? h('span', { className: 'tf-badge' }, o.badge) : null);
      })));
  }

  function FormatChips(p) {
    var st = React.useState(p.defaultValue || []);
    var value = p.value !== undefined ? p.value : st[0];
    function toggle(v) {
      var next = value.indexOf(v) >= 0 ? value.filter(function (x) { return x !== v; }) : value.concat([v]);
      if (p.value === undefined) st[1](next);
      if (p.onChange) p.onChange(next);
    }
    return h('fieldset', { className: cx('tf-fieldset', p.className) },
      p.legend ? h('legend', { className: 'tf-legend' }, p.legend) : null,
      h('div', { className: 'tf-chips' }, (p.options || []).map(function (o) {
        var v = typeof o === 'string' ? o : o.value;
        var label = typeof o === 'string' ? o : o.label;
        return h('label', { key: v, className: 'tf-chip' },
          h('input', { type: 'checkbox', checked: value.indexOf(v) >= 0, onChange: function () { toggle(v); } }),
          h(Icon, { name: 'check', size: 16 }),
          h('span', null, label));
      })),
      p.hint ? h('p', { className: 'tf-hint' }, p.hint) : null);
  }

  var RUN_ICONS = { queued: 'waiting', resolving: 'transcript', downloading: 'transcript', decoding: 'transcript', fetching: 'transcript', transcribing: 'transcript', done: 'done', skipped: 'skip', failed: 'failed' };
  function RunItem(p) {
    var state = p.state || 'queued';
    var busy = state === 'resolving' || state === 'downloading' || state === 'fetching' || state === 'decoding';
    var ch = p.chunks;
    var pct = ch && ch.total ? Math.min(100, Math.round(ch.done / ch.total * 100)) : p.percent;
    var line = p.message;
    var showBar = state === 'transcribing' || (state === 'decoding' && pct != null);
    return h('li', { className: cx('tf-run', p.className), 'data-state': state },
      h('span', { className: 'tf-run-icon' }, busy ? h(Spinner, null) : h(Icon, { name: RUN_ICONS[state] || 'waiting', size: 20 })),
      h('span', { className: 'tf-run-title', title: p.title }, p.title),
      p.total ? h('span', { className: 'tf-run-position', dir: 'ltr' }, '[' + p.position + '/' + p.total + ']') : h('span', null),
      h('div', { className: 'tf-run-detail' },
        showBar ? h('progress', { className: 'tf-progress', max: 100, value: pct, 'aria-label': p.title }) : null,
        line || p.elapsed || ch ? h('div', { className: 'tf-run-state' },
          h('span', null, line || (ch ? ch.done + '/' + ch.total + (p.chunksLabel ? ' ' + p.chunksLabel : '') : null)),
          p.elapsed ? h('span', { className: 'tf-run-clock', dir: 'ltr' }, p.elapsed) : null) : null));
  }

  var EXIT = {
    0: ['Success', 'success'],
    1: ['Setup, filesystem or other runtime error', 'danger'],
    2: ['Invalid arguments', 'danger'],
    3: ['Finished, but some inputs or items failed', 'warning'],
    130: ['Interrupted with Ctrl-C', 'neutral']
  };
  function RunSummary(p) {
    var labels = assign({ transcribed: 'transcribed', skipped: 'skipped', failed: 'failed', exit: 'Exit' }, p.labels || {});
    var ex = p.exitCode != null ? (EXIT[p.exitCode] || ['', 'neutral']) : null;
    return h('div', { className: cx('tf-summary', p.className) },
      h('div', { className: 'tf-counts', role: 'group', 'aria-label': p.label },
        h('p', { className: 'tf-count', 'data-tone': 'success' }, h('b', null, p.transcribed || 0), h('span', null, labels.transcribed)),
        p.skipped ? h('p', { className: 'tf-count', 'data-tone': 'skipped' }, h('b', null, p.skipped), h('span', null, labels.skipped)) : null,
        p.failed ? h('p', { className: 'tf-count', 'data-tone': 'danger' }, h('b', null, p.failed), h('span', null, labels.failed)) : null),
      ex ? h('p', { className: 'tf-exit' }, h(Badge, { tone: ex[1] }, p.exitText || ex[0]), h('span', null, labels.exit), h('code', { dir: 'ltr' }, p.exitCode)) : null);
  }

  function LogPane(p) {
    return h('div', { className: cx('tf-log', p.className), role: 'log', tabIndex: 0, 'aria-label': p.label || 'Log', style: p.height ? { maxHeight: p.height } : undefined },
      (p.lines || []).map(function (l, i) {
        return h('div', { key: i, className: 'tf-log-line' },
          h('span', { className: 'tf-log-time' }, l.time),
          h('span', { className: 'tf-log-level', 'data-level': l.level }, (l.level || '').toUpperCase()),
          h('span', { className: 'tf-log-text' }, l.text));
      }));
  }

  function CommandPreview(p) {
    var st = React.useState(false);
    var parts = String(p.command || '').match(/"[^"]*"|'[^']*'|\S+/g) || [];
    function copy() {
      try {
        if (navigator.clipboard) navigator.clipboard.writeText(p.command);
      } catch (e) { /* clipboard blocked */ }
      st[1](true);
      setTimeout(function () { st[1](false); }, 1600);
    }
    return h('div', { className: cx('tf-command', p.className) },
      h('span', { className: 'tf-command-prompt', 'aria-hidden': 'true' }, '$'),
      h('code', null, parts.map(function (t, i) {
        var cls = i === 0 ? 'tf-bin' : t.charAt(0) === '-' ? 'tf-flag' : undefined;
        return h(Fragment, { key: i }, i ? ' ' : null, cls ? h('span', { className: cls }, t) : t);
      })),
      p.copyLabel ? h(Button, { size: 'sm', icon: st[0] ? 'check' : 'copy', onClick: copy }, st[0] ? (p.copiedLabel || p.copyLabel) : p.copyLabel) : null);
  }

  var api = {
    Icon: Icon, Spinner: Spinner, Ornament: Ornament, Button: Button, Badge: Badge, Notice: Notice, ProgressBar: ProgressBar, Card: Card,
    Steps: Steps, Dropzone: Dropzone, JobStatus: JobStatus, CueList: CueList, ToolRow: ToolRow, SiteHeader: SiteHeader, SiteFooter: SiteFooter,
    Hero: Hero, Field: Field, Switch: Switch, ChoiceCards: ChoiceCards, FormatChips: FormatChips, RunItem: RunItem, RunSummary: RunSummary,
    LogPane: LogPane, CommandPreview: CommandPreview
  };

  window.Tafrigh = Object.assign(window.Tafrigh || {}, api);
})();
