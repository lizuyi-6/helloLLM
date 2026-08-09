# 第 42 章 · 三张地图:把全书串起来

到这里,你已经走完了全书。我们见过词元、嵌入、注意力、Transformer、Logits、Softmax、采样、损失、梯度、优化器、训练循环、多模态、记忆、Agent、工程化、量化、推理系统……

这么多概念,如果不整理,很容易变成一团散沙。

所以这一章不引入任何新东西。它只做一件事:**把全书画成三张地图**。

如果你能在一张白纸上独立画出这三张图,这本书的任务就完成了。

---

## 地图一 · 模型内部 —— 一句话进来,变成了什么

这是回答"模型工作时,里面发生了什么"的地图。

### 整体信息流

```mermaid
flowchart TD
    Input["输入文本<br/>'道可道'"] --> Tok["分词器 Tokenizer<br/>把字符串切成词元"]
    Tok --> IDs["词元 ID 序列<br/>[12, 45, 12, ...]"]
    IDs --> EMB["嵌入查找表 Embedding<br/>每个 ID → 一个向量"]
    IDs --> POS["位置编码 Position<br/>每个位置 → 一个向量"]
    EMB --> ADD["+ 相加"]
    POS --> ADD
    ADD --> STACK["向量序列<br/>每个词元一行"]
    STACK --> BLK["Transformer Block × N 层"]
    BLK --> H["最终隐藏状态"]
    H --> HEAD["LM Head<br/>线性层 → 词表大小"]
    HEAD --> LG["Logits<br/>每个词一个得分"]
    LG --> SM["Softmax + 温度"]
    SM --> P["概率分布"]
    P --> SMP["采样<br/>Top-k / Top-p"]
    SMP --> OUT["输出的下一个词元"]
```

### 这张图里每一站都在干什么

| 站点 | 它解决的问题 | 对应章节 |
|---|---|---|
| 分词器 | 模型只懂数字,不懂数字怎么对应文字 | [02](02-tokenizer.md) |
| 词元 ID | 给文字一个稳定的整数身份 | [01](01-why-token.md) |
| 嵌入 | 让"语义相近"的词,在向量空间里真的离得近 | [03](03-embedding.md) |
| 位置编码 | 让模型分得清"猫追狗"和"狗追猫" | [04](04-position.md) |
| Transformer Block | 让每个位置都能"看到"上下文,并据此更新自己的表示 | [05](05-attention.md)–[10](10-block.md) |
| LM Head → Logits | 把内部表示,变成"词表里每个词的得分" | [11](11-logits.md) |
| Softmax + 采样 | 把得分变成概率,再从这个分布里挑一个出来 | [12](12-softmax.md), [15](15-sampling.md) |

### 一句话记住它

> **模型内部是一条单向流水线:文字 → 向量 → 一层层变换 → 一组得分 → 一个概率分布 → 挑一个。中间没有任何"思考",全是确定性的矩阵运算,只有最后"挑哪一个"这一步才掷骰子。**

---

## 地图二 · 训练 —— 这些参数是怎么学会的

这是回答"上面那张图里那么多的矩阵、那么多参数,一开始全是随机数,凭什么它最后就会说话了"的地图。

### 训练回路

```mermaid
flowchart TD
    DATA["训练数据<br/>'道可道非常道'"] --> SPLIT["切成<br/>(前缀, 下一个词) 对"]
    SPLIT --> FWD["前向 Forward<br/>让模型预测下一个词"]
    FWD --> PRED["模型给出的概率分布"]
    TRUE["真实下一个词"] --> LOSS["交叉熵损失<br/>真实词的概率越低,损失越大"]
    PRED --> LOSS
    LOSS --> BWD["反向 Backward<br/>自动求每个参数的梯度"]
    BWD --> GRAD["梯度<br/>'参数该往哪调、调多少'"]
    GRAD --> OPT["优化器 Optimizer<br/>带动量、自适应学习率"]
    OPT --> UPD["更新参数"]
    UPD -.下一轮再用新参数预测.-> FWD
```

### 这张图的核心因果关系

训练之所以能"学"到东西,链条是这样的:

1. **目标定义**——"预测下一个词"是一个**可以被打分**的任务:模型猜对了损失就小,猜错了损失就大([16](16-loss.md))。
2. **梯度指路**——损失对每个参数求导,得到的梯度就是"这个参数朝哪个方向调一点点,总损失会下降"([17](17-gradient.md))。
3. **优化器执行**——按梯度调,但要调得稳、调得准,这就有了学习率、动量、自适应方法([18](18-optimizer.md))。
4. **循环百万次**——在海量数据上重复这个过程,参数一点点地从随机走向"能预测下一个词"([19](19-training-loop.md))。

### 为什么"预测下一个词"这么简单的目标,会逼模型学会那么多

这是一个关键直觉([20](20-why-next-token-works.md)):

> 要准确预测下一个词,模型**必须**在内部建立起"这段话在讲什么、词和词什么关系、语法怎么走、常识是什么"的表示——因为**只有把这些都建对了,下一个词才能猜得准**。

预测下一个词只是个**考核标准**。模型为了在这个标准上拿高分,顺带把语言、知识、一点点推理能力都内化进了它的参数。这就是为什么看似平庸的训练目标能长出惊人的能力。

### 一句话记住它

> **训练 = 在海量"前缀→下一个词"样本上,反复执行"预测→算误差→算梯度→调参数"。参数不是被"教"会的,是被这个误差信号一点一点"推"到一个能把预测做好的位置上的。**

---

## 地图三 · AI 应用系统 —— 一个真实产品由什么拼成

地图一和地图二讲的是模型本身。但当你真正做一个 AI 产品(聊天助手、写作工具、客服、Agent)时,模型只是中间一个组件。这张图画的是**包在模型外面的那一整层工程**。

### 一个 AI 产品的骨架

```mermaid
flowchart TD
    U["用户"] --> GW["API 网关<br/>鉴权·限流·计费"]
    GW --> SESS["会话 / Context 管理<br/>维护对话历史·截断·压缩"]
    GW --> SP["System Prompt<br/>设定角色与边界"]
    SESS --> BUILD["组装请求"]
    SP --> BUILD
    RAG["RAG 检索<br/>从知识库取相关片段"] --> BUILD
    MEM["长期记忆 / Memory<br/>跨会话的用户画像"] --> BUILD
    TOOL["工具定义<br/>搜索·代码·数据库"] --> BUILD
    BUILD --> ROUTER["模型路由 Router<br/>简单问题→小模型·难题→大模型"]
    ROUTER --> LLM["LLM"]
    LLM --> DEC{"要调用工具吗?"}
    DEC -- 是 --> TOOLEXEC["执行工具"] --> BUILD
    DEC -- 否 --> STR["流式输出"]
    STR --> U
    LLM --> LOG["日志 / 可观测性<br/>Trace·指标·质量评估"]
    SAFETY["安全护栏<br/>输入输出过滤·PII 脱敏"] -.拦截.-> STR
```

### 每一块为什么必须存在

| 组件 | 没有它会出什么事 | 对应章节 |
|---|---|---|
| Context 管理 | 多轮对话记不住上下文,或上下文爆掉导致报错/费用失控 | [33](33-product-skeleton.md) |
| System Prompt | 模型不知道自己该扮演什么、该拒绝什么 | [33](33-product-skeleton.md) |
| RAG | 模型回答用的是训练时的旧知识,答不了你的私有数据 | [34](34-rag-engineering.md) |
| Memory | 每次对话都像第一次认识用户 | [29](29-five-memories.md) |
| 工具调用 | 模型只会说话,不能查实时信息、不能改数据库 | [31](31-tool-calling.md) |
| 模型路由 | 所有问题都用最贵的大模型,成本爆炸;全用小模型,难题答不好 | [36](36-local-cloud.md) |
| 流式输出 | 用户要等十几秒才看到第一个字,体验很差 | [39](39-inference-system.md) |
| 可观测性 | 出了问题不知道是哪一环出的,无法改进 | [35](35-safety-eval-observability.md) |
| 安全护栏 | 泄露隐私、说出不该说的话、被诱导越狱 | [35](35-safety-eval-observability.md) |

### Agent 在这张图里的位置

所谓 Agent([30](30-agent-essence.md)),本质上就是**把上面这条流水线里的"模型→工具→模型"这一段,变成一个由模型自己驱动的循环**:模型判断要不要调工具、调哪个、拿到结果后还要不要再调,直到它觉得可以给用户最终答复为止。

Agent 不是魔法,它就是**这条流水线在"工具调用"那一段被允许多转几圈**。

### 一句话记住它

> **一个 AI 产品 = 一个会不停"调用模型 + 处理上下文 + 可能调工具"的循环,外面包着鉴权、路由、可观测性、安全护栏。模型本身只是这个循环里最贵的那一次函数调用。**

---

## 三张地图怎么对齐

这三张图不是孤立的,它们是同一个系统的三个视角:

```mermaid
flowchart LR
    subgraph MAP2["地图二:训练"]
        direction TB
        T2["造出一组<br/>能预测下一个词的参数"]
    end
    subgraph MAP1["地图一:模型内部"]
        direction TB
        T1["用这组参数<br/>跑一遍前向,生成回答"]
    end
    subgraph MAP3["地图三:应用系统"]
        direction TB
        T3["把模型包进<br/>一个工程化的产品"]
    end
    MAP2 -- "训出的参数<br/>被加载进来" --> MAP1
    MAP1 -- "模型的调用<br/>被产品循环驱动" --> MAP3
```

- **地图二**产出的东西——一组训练好的参数——是**地图一**这条流水线能跑通的前提。
- **地图一**描述的那次"前向计算",是**地图三**里那个产品循环中、最核心也最贵的一次函数调用。
- **地图三**里所有的工程组件,本质上都是在**为地图一的那次调用准备输入、处理输出、控制成本、保证安全**。

理解了这三张图,你就理解了一个 AI 系统从训练到上线到运行的完整链条。

---

## 最后的自检:这 20 个问题你能答上几个

下面这些题,如果你能在不看书的条件下大致答上来,说明这本书你真的读进去了。答不上来的,回去翻对应章节。

1. 为什么不能把原始字符串直接喂给模型,非要先分词?([:material-book-arrow-right: 01](01-why-token.md), [02](02-tokenizer.md))
2. 嵌入向量"语义相近就离得近"这个性质是哪来的?([:material-book-arrow-right: 03](03-embedding.md))
3. 位置信息为什么不能靠"输入顺序"自然带进去?([:material-book-arrow-right: 04](04-position.md))
4. 注意力机制里 Q、K、V 各自代表什么?为什么是点积?([:material-book-arrow-right: 05](05-attention.md))
5. 因果掩码解决了什么问题?如果不加会怎样?([:material-book-arrow-right: 06](06-causal-mask.md))
6. 多头注意力比单头好在哪?"头专门负责语法"这种说法错在哪?([:material-book-arrow-right: 07](07-multihead.md))
7. Logits 为什么不能直接当概率用?Softmax 在干什么?([:material-book-arrow-right: 11](11-logits.md), [12](12-softmax.md))
8. 温度高/低分别会让输出怎样?Top-k 和 Top-p 的区别?([:material-book-arrow-right: 15](15-sampling.md))
9. 为什么用交叉熵而不是别的损失函数?([:material-book-arrow-right: 16](16-loss.md))
10. 梯度到底是什么?它怎么"知道"每个参数该往哪调?([:material-book-arrow-right: 17](17-gradient.md))
11. 学习率太大或太小分别会怎样?为什么需要优化器而不只是裸梯度下降?([:material-book-arrow-right: 18](18-optimizer.md))
12. "预测下一个词"这么简单的目标,为什么能逼出那么多能力?([:material-book-arrow-right: 20](20-why-next-token-works.md))
13. 模型的"知识"到底存在哪里?存在参数里还是上下文里?([:material-book-arrow-right: 21](21-where-knowledge-lives.md))
14. 幻觉为什么会产生?它和泛化是同一枚硬币的两面吗?([:material-book-arrow-right: 22](22-generalization-hallucination.md))
15. 视觉词元和"图片描述"有什么本质区别?([:material-book-arrow-right: 25](25-visual-token.md))
16. 模型有几种"记忆"?权重、上下文、RAG、Memory、KV Cache 各是什么?([:material-book-arrow-right: 29](29-five-memories.md))
17. Agent 和普通的一次模型调用,差别在哪?([:material-book-arrow-right: 30](30-agent-essence.md))
18. RAG 和微调,什么时候该用哪个?([:material-book-arrow-right: 37](37-tuning-vs-rag.md))
19. 量化为什么能让模型变小?它牺牲了什么?([:material-book-arrow-right: 38](38-quantization.md))
20. 推理时的 Prefill 和 Decode 两个阶段,为什么被分开优化?([:material-book-arrow-right: 39](39-inference-system.md))

---

## 结尾

如果你从头读到了这里——谢谢。

希望读完之后,你脑中对"大语言模型"这四个字的反应,不再是"很厉害的黑箱",也不是"一堆看不懂的公式",而是一个**你能拆开、能解释、能动手改、也知道它会在哪里失败**的具体的机器。

这就是本书全部的目的。

接下来,你可以:

- 去 [Level 1 实验](40-level1-experiments.md)亲手跑那些概念;
- 去 [Mini LLM](41-mini-llm.md)从零搭一个能生成中文的小模型;
- 或者回到[首页](../index.md),从地图开始重新走一遍。
