// MathJax 配置:支持 $...$ 行内公式与 $$...$$ 块级公式
window.MathJax = {
  tex: {
    inlineMath: [["\\(", "\\)"]],
    displayMath: [["\\[", "\\]"]],
    processEscapes: true
  },
  options: {
    ignoreHtmlClass: "norender",
    processHtmlClass: "arithmatex"
  }
};
