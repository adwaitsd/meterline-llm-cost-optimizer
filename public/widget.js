(function () {
  var script = document.currentScript;
  var host = (script && script.src) ? new URL(script.src).origin : "https://meterline.app";
  var box = document.createElement("div");
  box.style.cssText = "font-family:Arial,sans-serif;background:#ECEAE1;color:#000;border:1px solid #000;border-radius:5px;padding:18px 20px;max-width:420px;margin:16px 0;";
  box.innerHTML =
    '<div style="font-size:10px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;margin-bottom:6px;">METERLINE COST OPTIMIZER</div>' +
    '<div style="font-size:18px;font-weight:700;margin-bottom:8px;">Are you overpaying for LLM APIs?</div>' +
    '<p style="font-size:13px;margin:0 0 14px;color:#2B2B2B;">Compare 19 models across 6 providers with deterministic caching, batch, and routing maths.</p>' +
    '<a href="' + host + '/#builder" target="_blank" rel="noopener" style="display:inline-block;padding:8px 14px;border:1px solid #000;border-radius:5px;color:#000;text-decoration:none;font-size:12px;font-weight:700;">Analyse my workload &rarr;</a>';
  if (script && script.parentNode) {
    script.parentNode.insertBefore(box, script.nextSibling);
  }
})();
