# Hello LLM

> 像解释算法一样解释大语言模型——用图解、实验和直觉,让初学者脑中形成一台"可以运行的 LLM"。

[![Deploy Docs](https://github.com/lizuyi-6/helloLLM/actions/workflows/ci.yml/badge.svg)](https://github.com/lizuyi-6/helloLLM/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

📚 **在线阅读**:[https://lizuyi-6.github.io/helloLLM/](https://lizuyi-6.github.io/helloLLM/)

---

## 这是什么

《Hello LLM》是一套开源的中文大语言模型入门教程。它走一条和多数教程不同的路:

- ❌ 不是"API 调用 → Prompt → RAG → Agent"的应用速成——那只教会你**怎么用**,不告诉你**为什么能用**。
- ❌ 不是"矩阵 → 微积分 → Transformer 论文"的理论教材——技术正确,但初学者很快失去整体结构。
- ✅ 而是像《Hello 算法》讲算法那样:**先建立直觉,再用实验验证,最后才接触公式**。

读完后,你应该能在一张白纸上画出三张地图:**模型内部、训练、AI 应用系统**——并用自己的话回答"一句话进入模型之后,到底经历了什么"。

## 这本书刻意不做的事

- **不拟人化**:不说"模型在思考""模型知道""模型决定"。所有看似神奇的能力,背后都是可计算、可画图、可实验的机制。
- **不从一个你还没准备好的术语开始**:Transformer 被拆到很后面才正式出现。前面几章只关心一件事——一句话从输入到输出,中间发生了什么。
- **不靠嘴说**:每个核心概念都配有可运行的实验。

## 目录

全书共 **42 章 / 13 部分**。完整目录见[在线版](https://lizuyi-6.github.io/helloLLM/)首页,这里是大纲:

| 部分 | 主题 | 核心问题 |
|---|---|---|
| 一 | 一句话进入模型之后 | 文字怎么变成模型能处理的数字(词元、嵌入、位置) |
| 二 | 注意力 | 信息如何在上下文里流动(Q/K/V、因果掩码、多头、Transformer 块) |
| 三 | 从表示到生成 | 内部表示怎么变成"下一个词"(Logits、Softmax、采样) |
| 四 | 模型是怎么学会的 | 损失、梯度、优化器、训练循环 |
| 五 | 能力从何而来 | 为什么"预测下一个词"能学到一切;知识存哪;幻觉;规模 |
| 六 | 多模态 | 图片怎么进入模型;视觉词元不是图片描述 |
| 七 | 模型到底有没有"记忆" | 五种"记忆"的本质区别(权重/上下文/RAG/Memory/KV Cache) |
| 八 | Agent 与工具 | Agent 的本质;工具调用;Workflow vs Agent |
| 九 | 真实 AI 产品的工程 | 产品骨架、RAG 工程化、安全评估可观测性 |
| 十 | 本地与云 | 小模型 + 大模型的路由取舍 |
| 十一 | 训练、微调、RAG 的边界 | 改参数还是改上下文;量化 |
| 十二 | 推理系统 | Prefill/Decode、KV Cache、推理优化 |
| 十三 | 动手实现 | 八个纯 Python 实验 + 一个 PyTorch Mini LLM + 三张地图 |

## 快速开始

### 1. 在线阅读(无需安装)

直接访问 [在线版](https://lizuyi-6.github.io/helloLLM/)。

### 2. 本地跑实验

```bash
git clone https://github.com/lizuyi-6/helloLLM.git
cd helloLLM

# 建议用虚拟环境
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate

pip install -r requirements.txt

# 跑 Level 1 纯 Python 实验(只需 numpy)
python experiments/python/04_attention.py    # 看注意力怎么算
python experiments/python/06_gradient_descent.py  # 看梯度怎么走
```

### 3. 训练你自己的 Mini LLM

```bash
# CPU 上几分钟即可训练完成(字符级小模型)
python mini_llm/train.py --steps 300

# 用训好的模型生成文本
python mini_llm/generate.py --prompt "道可道"
python mini_llm/generate.py --prompt "上善若水" --temperature 0.7 --top_k 8
```

参考输出(loss 从 ~5.4 降到 ~1.9,生成道德经风格的中文):

```
道可道非常道,名可名非常名……
```

### 4. 本地预览文档网站

```bash
mkdocs serve
# 浏览器打开 http://127.0.0.1:8000
```

## 仓库结构

```
helloLLM/
├── docs/                    # 教程正文(MkDocs Material)
│   ├── index.md             # 首页(含三张地图)
│   ├── preface.md           # 序言
│   ├── chapters/            # 42 章正文
│   └── assets/              # logo、样式、MathJax 配置
├── experiments/python/      # Level 1:8 个纯 Python 实验
│   ├── 01_tokenizer.py      #   分词
│   ├── 02_embedding.py      #   嵌入与余弦相似度
│   ├── 03_softmax.py        #   Softmax / 温度 / 交叉熵
│   ├── 04_attention.py      #   单头因果自注意力
│   ├── 05_sampling.py       #   采样策略
│   ├── 06_gradient_descent.py   # 梯度下降
│   ├── 07_rag.py            #   RAG 检索
│   └── 08_agent.py          #   Agent 循环
├── mini_llm/                # Level 2:PyTorch Mini LLM
│   ├── tokenizer.py         #   字符级分词器
│   ├── embedding.py         #   Token + Position 嵌入
│   ├── attention.py         #   因果多头自注意力
│   ├── block.py             #   Transformer Block
│   ├── model.py             #   完整 GPT 风格模型
│   ├── dataset.py           #   数据集
│   ├── train.py             #   训练入口
│   └── generate.py          #   自回归生成入口
├── mkdocs.yml               # 文档站点配置
├── requirements.txt         # Python 依赖
└── .github/workflows/ci.yml # 自动构建并部署到 GitHub Pages
```

## 适合谁读

- ✅ 有基本编程基础(Python 语法),但**没学过深度学习**的人
- ✅ 在用 AI 产品,想知道"它到底怎么工作"的开发者
- ✅ 要做 AI 应用,想分清 RAG / 微调 / Agent / 推理各自边界的产品工程师
- ✅ 想亲手从零搭一个小 LLM 的人

**不需要**你会矩阵求导、读过 Transformer 论文、或有 GPU。

## 贡献

欢迎通过 Issue 和 Pull Request 参与:

- 指出表述不清、有误、或会误导直觉的地方
- 补充更好的实验或图示
- 翻译 / 校对

> 特别提醒:贡献内容请遵守本书的写作约定——**不拟人化、先问题后术语、每个概念尽量配实验**。详见 `BUILD/AUTHOR_GUIDE.md`。

## License

[MIT](LICENSE) —— 自由使用、修改、分发。

## 致谢

本书的写作方法受《Hello 算法》[github.com/krahets/hello-algo](https://github.com/krahets/hello-algo) 的启发——用图解、实验和直觉讲解复杂主题。本书内容、目录、视觉素材均为原创,未复制任何来自上述项目的内容。
