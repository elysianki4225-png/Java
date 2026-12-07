/* ---------- 浏览器内运行 Java（CheerpJ） ---------- */
let cjReady = null;
function ensureCJ() {
  if (cjReady) return cjReady;
  // 运行器第一次使用时才下载环境；失败后清理脚本，允许用户重试。
  cjReady = (async () => {
    if (typeof window.cheerpjInit !== "function") {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/cheerpj3@3.0.2/dist/cheerpj.js";
        script.async = true;
        const timer = setTimeout(() => finish(false), 15000);
        function finish(ok) {
          clearTimeout(timer);
          script.onload = script.onerror = null;
          if (!ok || typeof window.cheerpjInit !== "function") {
            script.remove();
            reject(new Error("NO_CJ"));
          } else resolve();
        }
        script.onload = () => finish(true);
        script.onerror = () => finish(false);
        document.head.appendChild(script);
      });
    }
    await window.cheerpjInit();
    return true;
  })().catch((error) => { cjReady = null; throw error; });
  return cjReady;
}
function extractMainClass(src) {
  let m = src.match(/public\s+class\s+([A-Za-z_$][A-Za-z0-9_$]*)/);
  if (m) return m[1];
  m = src.match(/class\s+([A-Za-z_$][A-Za-z0-9_$]*)/);
  return m ? m[1] : null;
}
async function runJava(source, outEl, statusEl) {
  statusEl.textContent = "正在准备……";
  let cls = extractMainClass(source);
  if (!cls) {
    outEl.innerHTML = '<span class="err">找不到可运行的类。请确保代码里有一个包含 `public static void main` 的类（建议类名 Main）。</span>';
    statusEl.textContent = "无法运行";
    return;
  }
  try {
    statusEl.textContent = "首次运行需联网加载 Java 运行环境，稍等几秒……";
    await ensureCJ();
  } catch (e) {
    outEl.innerHTML = '<span class="err">无法加载浏览器内的 Java 运行环境（CheerpJ）。\n请确认电脑已联网；或者把代码复制到本地 JDK 运行。\n（你依然可以随时复制本页任何代码。）</span>';
    statusEl.textContent = "运行环境不可用";
    return;
  }
  window.cheerpjAddStringFile("/app/" + cls + ".java", source);
  const origLog = console.log, origErr = console.error, origWarn = console.warn;
  const lines = [];
  const sink = function () { lines.push(Array.prototype.map.call(arguments, String).join(" ")); };
  console.log = sink; console.error = sink; console.warn = sink;
  outEl.textContent = "";
  statusEl.textContent = "运行中……";
  try {
    await window.cheerpjRunMain(cls, "/app/");
  } catch (e) {
    lines.push("运行出错：" + (e && e.message ? e.message : String(e)));
  } finally {
    console.log = origLog; console.error = origErr; console.warn = origWarn;
  }
  const txt = lines.join("\n");
  outEl.textContent = txt || "（程序没有输出。如果用了 Scanner 读键盘，浏览器里无法输入，请改用不需要输入的例子。）";
  statusEl.textContent = "运行完成";
}

export { runJava };
