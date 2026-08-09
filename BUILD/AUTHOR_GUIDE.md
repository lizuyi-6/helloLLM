# 《Hello LLM》写作指南（Author Guide）

> 这是全体章节撰写者必须遵守的唯一规范。每写一章前先通读本文件。
> 核心哲学:**像解释算法一样解释 LLM**——现象 → 疑问 → 直觉 → 可视化 → 最小实验 → 数学 → 真实工程。让读者脑中形成一台"可以运行的 LLM"。

---

## 1. 这本书要走第三条路

市面上 LLM 教程有两个极端:

- **应用派**:API 调用、Prompt、RAG、Agent——读完会用,不知道模型为什么能工作。
- **理论派**:矩阵、微积分、Attention 公式——技术上正确,初学者很快失去结构。

《Hello LLM》走第三条路:

```
现象 → 产生疑问 → 建立直觉 → 可视化信息流 → 最小实验 → 数学解释 → 真实工程
```

最终目标不是让读者背术语,而是让读者能自己回答:

> 一句话进入模型以后,到底经历了什么?

---

## 2. 写作铁律(硬性,违反即退稿)

### 2.1 先讲问题,再讲术语
**禁止**开篇即:
> Transformer 是一种基于 Self-Attention 的神经网络架构……

**必须**从一个具体问题切入:
> 一句话有 100 个词,模型怎么知道第 3 个词应该参考第 87 个词?

然后再引出 Attention。

### 2.2 每章必须拆掉一个错误直觉
每章的"错误直觉 → 矛盾 → 真正机制"是本书最大特色,不可省略。错误直觉要写**初学者真正会这么想**的版本,而不是稻草人。

### 2.3 严禁过度拟人化(最重要)
**绝对禁止**的写法(除非明确标注"这只是一个教学类比"):
- ❌ "模型看到这个词后开始思考……"
- ❌ "模型知道这是一个苹果……"
- ❌ "模型意识到……/模型决定……"
- ❌ "第三个 Attention Head 专门负责语法……"(把某一维/head 钉死成某种人类可读功能)
- ❌ "Embedding 的某一维就是'动物'……"
- ❌ "Visual Token 就代表一块物体……"

**推荐**句式:
- ✅ "一种常见实现是……"
- ✅ "为了建立直觉,可以先理解成……(但真实情况是……)"
- ✅ "真实模型会更复杂,但核心结构是……"
- ✅ "在这一步,模型的计算可以理解成……"

### 2.4 不要把比喻当事实
比喻用来建立直觉,但必须**显式标注比喻边界**。写完比喻后要有一句:"这只是比喻;实际发生的是……"

### 2.5 不要把某一种实现说成唯一实现
不同模型实现差异很大。用"一种常见实现是""GPT 风格的模型通常……""许多模型采用……",而非"模型就是这样"。

### 2.6 中文自然 + 技术准确
- 全书中文。专业术语首次出现用"中文(English)"形式,如"词元(Token)"。之后可择一使用。
- 不故作高深,不堆砌术语,不夹英文长句。
- 数学公式用 KaTeX(`$...$` 行内,`$$...$$` 块级)。公式是"技术对应"那节才出现,前文先用直觉。

---

## 3. 每章统一模板(10 节,顺序固定)

每一章正文按以下 10 节组织(可用 Markdown 二级标题 `##`):

```markdown
## 1. 一个真实问题
用一个具体、可感知的问题开场。不要抽象。60–150 字。

## 2. 初学者的错误直觉
写出读者**真的会**产生的那个直觉。诚实,不要稻草人。

## 3. 为什么这个直觉会撞墙
给出一个矛盾/反例,让读者自己发现直觉站不住。

## 4. 正确的脑内模型
建立新直觉。这里是全章最重要的一段。用大白话讲清"到底发生了什么"。

## 5. 信息流图
一个 Mermaid 图(见第 5 节规范),把这一步放进整条信息流里。

## 6. 数学 / 技术对应
把第 4 节的直觉翻译成公式或精确描述。直觉在前,公式在后。每个符号都要解释。

## 7. 最小实验
指向 `experiments/python/` 里的对应脚本(或 `mini_llm/`),给出"运行命令 + 你会看到什么 + 这说明了什么"。不要照抄代码,讲清观察点。

## 8. 常见误解
列 3–5 条读者常见的误解,逐条用一两句话纠正。

## 9. 本章小结
3–6 行,核心是"读者现在脑中应该多了一台什么样的机器"。

## 10. 下一章为什么自然出现
用一句话留悬念,把信息流推到下一个环节。
```

> 部分概述性章节(如序言、知识地图、Level 1 实验导览)可灵活调整结构,但主体章节必须严格遵循。

---

## 4. 术语表(全书统一,必须用这些中文译名)

| English | 中文(首次出现用此式) |
|---|---|
| Token | 词元(Token) |
| Tokenizer | 分词器(Tokenizer) |
| Vocabulary | 词表(Vocabulary) |
| Token ID | 词元 ID |
| Embedding | 嵌入向量(Embedding) |
| Positional Encoding | 位置编码(Positional Encoding) |
| Hidden State | 隐藏状态(Hidden State) |
| Self-Attention | 自注意力(Self-Attention) |
| Query / Key / Value | 查询 / 键 / 值(Q / K / V) |
| Dot Product | 点积 |
| Softmax | Softmax |
| Mask / Causal Mask | 掩码 / 因果掩码 |
| Multi-Head Attention | 多头注意力(Multi-Head Attention) |
| Residual Connection | 残差连接 |
| Layer Normalization | 层归一化(LayerNorm) |
| MLP / FFN | 前馈网络(MLP / FFN) |
| Transformer Block | Transformer 块 |
| Logits | Logits(未归一化得分) |
| Probability Distribution | 概率分布 |
| Next Token Prediction | 预测下一个词元 |
| Autoregressive | 自回归(Autoregressive) |
| Sampling | 采样 |
| Temperature | 温度(Temperature) |
| Top-k / Top-p | Top-k / Top-p |
| Dataset / Batch | 数据集 / 批次(Batch) |
| Forward / Loss | 前向 / 损失(Loss) |
| Cross Entropy | 交叉熵(Cross Entropy) |
| Gradient / Backpropagation | 梯度 / 反向传播(Backpropagation) |
| Optimizer / Learning Rate | 优化器 / 学习率 |
| Parameters / Weights | 参数 / 权重(Weights) |
| Context | 上下文(Context) |
| RAG | 检索增强生成(RAG) |
| Memory | 记忆(Memory) |
| KV Cache | KV 缓存(KV Cache) |
| Quantization | 量化(Quantization) |
| Prefill / Decode | 预填充(Prefill)/ 解码(Decode) |
| Tool / Function Calling | 工具调用 / 函数调用 |
| Agent | 智能体(Agent) |
| Visual Token | 视觉词元(Visual Token) |
| Vision Encoder / ViT | 视觉编码器(ViT) |
| Patch | 图块(Patch) |
| Modal Alignment | 模态对齐 |
| Contrastive Learning | 对比学习 |
| Distillation | 蒸馏(Distillation) |
| LoRA / QLoRA | LoRA / QLoRA(保留英文) |
| SFT | 监督微调(SFT) |
| Guardrails | 安全护栏(Guardrails) |
| Observability | 可观测性(Observability) |

---

## 5. 图(Mermaid)规范

- 用 ` ```mermaid ` 代码块。优先用 `flowchart LR/TD`、`graph`、`sequenceDiagram`。
- **每个关键概念必须有图**。图先于公式出现。
- 节点文字用中文,简短。
- 用方向体现信息流:`输入 → 处理 → 输出`。
- 颜色克制,默认主题即可;不要为美观堆样式。
- 禁止用图替代精确说明——图建直觉,文字给精度。

示例(可复用风格):

```mermaid
flowchart LR
    A[输入文本] --> B[分词器]
    B --> C[词元 ID 序列]
    C --> D[嵌入向量]
    D --> E[Transformer]
    E --> F[Logits]
    F --> G[概率分布]
    G --> H[下一个词元]
```

---

## 6. 实验引用规范

主体章节的"最小实验"一节,按此格式指向实验脚本:

```markdown
**对应实验**:`experiments/python/04_attention.py`

运行:
\`\`\`bash
python experiments/python/04_attention.py
\`\`\`

你会看到:
- 输入两个向量后,点积得到一个标量分数;
- ……(具体观察点)

这说明:……(把观察连回本章的核心直觉)。
```

实验脚本清单(已规划,可引用):

| 脚本 | 主题 | 说明第几章 |
|---|---|---|
| `01_tokenizer.py` | 字符级 / BPE 风格分词 | ch02 |
| `02_embedding.py` | 词→向量、相似度 | ch03 |
| `03_softmax.py` | softmax 数值与温度 | ch05 / ch15 |
| `04_attention.py` | 单头注意力 QKV | ch05 |
| `05_sampling.py` | 贪心 / 温度 / top-k / top-p | ch15 |
| `06_gradient_descent.py` | 一维梯度下降 | ch17 |
| `07_rag.py` | 极简向量检索 | ch29 / ch34 |
| `08_agent.py` | 最小 agent loop | ch30 |

`mini_llm/`(PyTorch)对应 ch42 与训练相关章节。

---

## 7. MkDocs Material 语法要点

- 提示框用 admonition:
  ```markdown
  !!! info "直觉"
      这里放建立直觉的话。
  !!! warning "常见误解"
      这里放要纠正的误解。
  !!! tip "实验"
      运行 `python experiments/python/xx.py` 观察……
  ```
- 代码块带语言标记,会被高亮。
- 章节标题用 `#`(章标题,文件第一行)、`##`(节)。
- 公式行内 `$x$`,块级 `$$x$$`。
- 上一章/下一章导航由模板自动生成,章末**不要**手写导航链接,但第 10 节的"下一章为什么出现"照常写。

---

## 8. 篇幅与质量

- 主体章节目标 1800–3000 中文字(不含代码/图)。概述性章节可短至 600–1200 字。
- 宁可少写一节、写透,也不要凑字数。
- 每一章独立读也要能懂,但要有 1–2 处回指前置章节("我们在第 3 章看到嵌入向量……")。
- **自查**:写完问自己——一个只会普通编程、没学过机器学习的人,读完这章能用自己的话讲清这一步吗?能画图吗?不能就改。

---

## 9. 禁止清单(再次强调)

- ❌ 把模型说成有意识、会思考、能"看到/知道/决定"
- ❌ 把某一维度 / 某个 head 钉死成某种人类语义功能
- ❌ 用"模型突然觉醒""涌现出意识""产生了理解"等神秘化表述
- ❌ 把比喻当事实而不标注
- ❌ 开篇堆术语而不先给问题
- ❌ 省略"错误直觉"那节
- ❌ 抄袭 hello-algo 或任何现有教程的文字/目录/素材
- ❌ 把某种实现写成"所有模型都是这样"

---

## 10. 文件命名与头

每章文件第一行是 `# 章标题`(纯中文标题,不带编号)。文件名由章节表给定。所有章节文件放在 `docs/chapters/`。
