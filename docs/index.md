# Hello LLM

> 像《Hello 算法》解释算法一样,用图解、实验和直觉,解释大语言模型。

本套教程只有一个目标:**让你脑中形成一台"可以运行的 LLM"**。

读完之后,你应该能用自己的话、自己画的图,回答这个问题——

> 一句话进入模型以后,到底经历了什么?

<div class="grid cards" markdown>

- :material-book-open-page-variant: **[开始阅读](preface.md)**

    从序言开始,了解这本书为什么存在、该怎么读。

- :material-map-marker-path: **[看三张地图](chapters/42-three-maps.md)**

    全书最终要把所有概念串成三张统一的地图。

- :material-language-python: **[动手实验](chapters/40-level1-experiments.md)**

    八个纯 Python 实验 + 一个 PyTorch Mini LLM,每个概念都能"跑出来看"。

</div>

---

## 它解决什么问题

市面上的 LLM 教程常走两个极端:

- **应用派**:`API 调用 → Prompt → RAG → Agent`。读完会用 AI,但不知道模型**为什么能工作**。
- **理论派**:`矩阵 → 微积分 → Transformer 论文 → Attention 公式`。技术上正确,但初学者很快失去整体结构。

《Hello LLM》走第三条路:

```mermaid
flowchart LR
    A[现象] --> B[产生疑问]
    B --> C[建立直觉]
    C --> D[可视化信息流]
    D --> E[最小实验]
    E --> F[数学解释]
    F --> G[真实工程]
```

**先建立正确直觉,再接触公式。每一个抽象概念,都能通过实验观察。**

---

## 三张地图

整本书最终要让读者形成三张统一的地图。

### 地图一 · 模型内部 —— 一句话进来,变成了什么

```mermaid
flowchart TD
    Input[输入文本] --> Token[词元 Token]
    Token --> Emb[嵌入向量 Embedding]
    Emb --> Trans[Transformer]
    Trans --> Hidden[隐藏状态]
    Hidden --> Logits[Logits 未归一化得分]
    Logits --> Prob[概率分布]
    Prob --> Out[输出下一个词元]
```

### 地图二 · 训练 —— 模型是怎么学会的

```mermaid
flowchart TD
    Data[数据] --> Fwd[前向 Forward]
    Fwd --> Pred[预测]
    Pred --> Loss[损失 Loss]
    Loss --> Bwd[反向 Backward]
    Bwd --> Grad[梯度 Gradient]
    Grad --> Opt[优化器 Optimizer]
    Opt --> Param[参数 Parameters]
    Param -.更新后再次预测.-> Fwd
```

### 地图三 · AI 应用系统 —— 一个真实产品由什么拼成

```mermaid
flowchart TD
    U[用户] --> G[网关 Gateway]
    G --> SP[System Prompt]
    G --> CM[Context 管理]
    G --> RAG[RAG / Memory]
    G --> Tools[Tools]
    G --> RT[Model Router]
    SP & CM & RAG & Tools & RT --> LLM[LLM]
    LLM --> ST[Streaming]
    ST --> U
```

---

## 这本书怎么读

- **只想理解 LLM 怎么工作** → 读第一到第五部分(地图一 + 地图二),这是核心。
- **做 AI 产品** → 加读第七到第十二部分(地图三 + 推理 + 工程)。
- **想亲手搭一个** → 直接跳到第十三部分,一边跑 Mini LLM 一边回查前面的概念。

每一章都尽量遵循同一个结构:**一个真实问题 → 初学者的错误直觉 → 为什么撞墙 → 正确的脑内模型 → 信息流图 → 数学对应 → 最小实验 → 常见误解 → 小结 → 下一章为什么自然出现。**

!!! info "关于本书的措辞"
    本书刻意避免拟人化:模型不会"思考""知道""决定"。所有看似神奇的能力,背后都是**可计算、可画图、可实验**的机制。建立直觉时我们会用比喻,但每个比喻都会标注边界——**比喻不是事实**。

---

## 快速开始

```bash
git clone https://github.com/lizuyi-6/helloLLM.git
cd helloLLM

# 跑纯 Python 实验(只需 numpy)
python experiments/python/04_attention.py

# 训练你自己的 Mini LLM(需 PyTorch)
python mini_llm/train.py --steps 300
python mini_llm/generate.py --prompt "道可道"
```

## 项目状态

本书为开源共建项目,采用 [MIT 协议](https://github.com/lizuyi-6/helloLLM/blob/main/LICENSE)。欢迎在 GitHub 上提出issue 与 PR。
