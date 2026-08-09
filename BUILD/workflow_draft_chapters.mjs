// Hello LLM — 章节并行起草工作流
// 每个章节由一个独立 agent 撰写,先读 AUTHOR_GUIDE.md,再把完整章节写入 docs/chapters/<file>
export const meta = {
  name: 'hello-llm-draft-chapters',
  description: '并行起草《Hello LLM》全部主体章节,每章写一个 markdown 文件',
  phases: [
    { title: 'Draft', detail: '每个 agent 写一章,写入 docs/chapters/' },
  ],
}

const GUIDE = 'X:\\helloLLM\\BUILD\\AUTHOR_GUIDE.md'
const DIR = 'X:\\helloLLM\\docs\\chapters'

// 章节表:file / part / title / brief(要点) / keyTerms / exp(对应实验,可空)
const chapters = [
  // 第一部分:一句话进入模型之后
  {
    file: '01-why-token.md', part: '第一部分 · 一句话进入模型之后', title: '为什么不能直接把文字喂给模型',
    brief: `从"模型只懂数字"这个根本事实切入。问题:计算机能存文字,为什么模型不能直接吃文字?错误直觉:"模型能直接读懂中文字符"。矛盾:模型的所有运算都是浮点矩阵运算,字符无法参与。真正模型:必须把文字变成"离散整数 ID"再变成"向量"。信息流图:文字→切分→ID→向量。引出"词元(Token)"概念,但不展开 BPE(留给第 2 章)。强调:Token 不是"一个字"。`,
    keyTerms: 'Token, 词元, Token ID, 离散与连续',
    exp: 'experiments/python/01_tokenizer.py',
  },
  {
    file: '02-tokenizer.md', part: '第一部分 · 一句话进入模型之后', title: '分词器:把文字切成词元',
    brief: `问题:为什么"hello"可能是一个 Token,而"unbelievable"可能是三个?错误直觉:"分词器按词/按字切分"。矛盾:英文按词词表太大、按字粒度太碎,中文又没有空格。真正机制:子词分词(BPE 的直觉——高频片段合并成词元)。讲清:词表(Vocabulary)、词元 ID、为什么同一个词在不同上下文是不同切分、为什么 Token 数 ≠ 字数。给出一个最小 BPE 合并的直觉。`,
    keyTerms: 'Tokenizer, Vocabulary, 词元 ID, BPE, 子词',
    exp: 'experiments/python/01_tokenizer.py',
  },
  {
    file: '03-embedding.md', part: '第一部分 · 一句话进入模型之后', title: '嵌入:给词元一个坐标',
    brief: `问题:有了 ID(比如 42 号),为什么不能直接用 42 这个数,而要变成一个几百维的向量?错误直觉:"Embedding 是给词贴一个意思标签/类别编号"。矛盾:整数 42 和 43 的大小关系没有语义意义,但"猫"和"狗"应该相近。真正模型:每个词元 ID 对应一个可训练的高维向量(查表),向量之间的方向/距离承载语义,且这些向量是训练学出来的、不断变化的。强调:不要说"某一维代表动物"。讲点积衡量相似度。`,
    keyTerms: 'Embedding, 嵌入向量, 词表查表, 点积, 相似度',
    exp: 'experiments/python/02_embedding.py',
  },
  {
    file: '04-position.md', part: '第一部分 · 一句话进入模型之后', title: '顺序:为什么位置不能丢',
    brief: `问题:"狗咬人"和"人咬狗"词元一样、嵌入一样,模型怎么区分?错误直觉:"模型按输入顺序自然就知道位置"。矛盾:Transformer 的注意力对位置不敏感(排列不变的),打乱顺序会得到几乎一样的表示。真正模型:必须显式把"位置信息"加进嵌入——位置编码。讲两种直觉(绝对位置编码 / 旋转位置编码 RoPE 的直觉,不深挖公式),强调位置编码让"同样的词在不同位置有不同的向量"。`,
    keyTerms: 'Positional Encoding, 旋转位置编码 RoPE, 排列不变性',
    exp: 'experiments/python/02_embedding.py',
  },

  // 第二部分:注意力
  {
    file: '05-attention.md', part: '第二部分 · 注意力:让信息流动', title: '注意力的诞生:Q/K/V 与点积',
    brief: `本章是全书枢纽。问题:一句话有 100 个词,模型怎么知道第 3 个词该参考第 87 个词?错误直觉:"模型先知道哪里重要,然后去看那里"。矛盾:模型事先根本不知道哪里重要——"重要"是算出来的,不是先验的。真正机制:每个位置同时生成 Q/K/V 三个向量;每个位置用自己的 Q 和所有位置的 K 做点积得到"相关度分数";softmax 归一化成权重;用权重对所有位置的 V 加权求和,得到这个位置的新表示。强调"所有位置都参与、权重自然涌现"。讲清点积为什么能衡量相关(Q/K 是学出来的,学到的方向就是"该关注什么")。信息流图必须画清 Q·Kᵀ→softmax→·V。`,
    keyTerms: 'Self-Attention, Q/K/V, 点积, 相关度, 加权求和',
    exp: 'experiments/python/04_attention.py',
  },
  {
    file: '06-causal-mask.md', part: '第二部分 · 注意力:让信息流动', title: '因果掩码:只能看左边',
    brief: `问题:生成第 5 个词时,模型能偷看第 6 个词吗?错误直觉:"模型一边生成一边看后面调整"。矛盾:训练时整句一起算,若不加限制,第 3 个位置会用到第 7 个位置的信息——这等于作弊,推理时根本还没有第 7 个词。真正机制:因果掩码(Causal Mask)把"看向未来"的相关度置为 −∞,softmax 后权重为 0。强调这是"训练能并行、又保证因果性"的关键。图:三角掩码矩阵。`,
    keyTerms: 'Causal Mask, 因果性, −∞ 掩码',
    exp: 'experiments/python/04_attention.py',
  },
  {
    file: '07-multihead.md', part: '第二部分 · 注意力:让信息流动', title: '多头:同时保持多种关系',
    brief: `问题:一个词和别的词的关系不止一种(语法关系、指代关系、语义关系……),一组 Q/K/V 够吗?错误直觉:"每个 head 专门负责一种人类可命名的关系(语法head、指代head)"。矛盾:实际观察到的 head 模式复杂且不可简单命名,把它们钉死成人类标签是误导。真正机制:把向量切成多组并行算多个注意力(多头),每组学不同的关注模式,结果拼接。强调"多组并行 = 模型同时维持多种关系结构",但不要给单个 head 贴人类语义标签。`,
    keyTerms: 'Multi-Head Attention, 头, 拼接',
    exp: 'experiments/python/04_attention.py',
  },
  {
    file: '08-ffn.md', part: '第二部分 · 注意力:让信息流动', title: '前馈网络:每个位置独立加工',
    brief: `问题:注意力让信息在位置之间流动了,但"对每个位置收到的信息做加工"在哪里发生?错误直觉:"注意力就是模型的全部思考"。矛盾:注意力只是"加权混合",本质是线性组合,缺乏非线性变换能力。真正机制:每个位置独立过一个相同的小 MLP(两层+激活),这是"在每个位置上做记忆/变换"的地方,也是模型大部分参数所在。强调注意力=位置间通信,FFN=位置内加工,两者交替。`,
    keyTerms: 'MLP, FFN, 激活函数, 非线性',
    exp: 'experiments/python/04_attention.py',
  },
  {
    file: '09-residual-norm.md', part: '第二部分 · 注意力:让信息流动', title: '残差与归一化:让深层网络可训练',
    brief: `问题:堆几十层 Transformer,信号为什么不消失/爆炸?错误直觉:"层数越多越好,直接堆就行"。矛盾:深层网络梯度消失/爆炸,训不动。真正机制:残差连接(把输入加回输出,信息有"高速公路"绕过每层)让深层可训;层归一化稳定每层分布。强调这两个是"工程上让深网络可行"的关键,不是装饰。图:残差旁路。`,
    keyTerms: 'Residual Connection, LayerNorm, 残差, 梯度流动',
    exp: 'experiments/python/04_attention.py',
  },
  {
    file: '10-block.md', part: '第二部分 · 注意力:让信息流动', title: 'Transformer 块:搭积木',
    brief: `问题:前面这些零件怎么组装?错误直觉:"Transformer 是一个黑箱"。矛盾:不理解结构就无法定位问题。真正机制:一个 Transformer Block = [多头注意力 + 残差+归一] → [FFN + 残差+归一];把 N 个这样的块堆起来就是 Transformer 主体。强调"积木式重复"。图:单个块的结构 + 堆叠。承上启下:输出是隐藏状态,下一部分讲它如何变成词。`,
    keyTerms: 'Transformer Block, 堆叠, 隐藏状态',
    exp: 'experiments/python/04_attention.py',
  },

  // 第三部分:从表示到生成
  {
    file: '11-logits.md', part: '第三部分 · 从表示到生成', title: 'Logits:模型最后的打分',
    brief: `问题:最后一层隐藏状态是一个向量,怎么变成"下一个词是哪个"的判断?错误直觉:"模型直接输出一个词"。矛盾:模型从不直接输出词,它输出的是对整个词表每个候选词的"打分"。真正机制:用一个矩阵把最后的隐藏状态投影到词表维度,得到每个词的未归一化得分(Logits)。强调 Logits 是"对每个候选词的相对偏好",还不是概率。`,
    keyTerms: 'Logits, 词表投影, 未归一化得分, 隐藏状态',
    exp: 'experiments/python/03_softmax.py',
  },
  {
    file: '12-softmax.md', part: '第三部分 · 从表示到生成', title: '概率分布:Softmax 把分数变成概率',
    brief: `问题:Logits 是任意大小的数(可正可负),怎么变成"加起来等于 1"的概率?错误直觉:"取最大的那个就行"。矛盾:我们常常不想总是取最大(后面采样章会讲),而且需要一个可比较的概率分布。真正机制:Softmax = exp(x)/Σexp(x),把分数指数化再归一化。讲清 exp 的作用(放大差距、变正)、为什么除以总和。图:分数→概率的柱状对比直觉。`,
    keyTerms: 'Softmax, 概率分布, exp, 归一化',
    exp: 'experiments/python/03_softmax.py',
  },
  {
    file: '13-next-token.md', part: '第三部分 · 从表示到生成', title: '预测下一个词元',
    brief: `问题:有了概率分布,"预测"到底意味着什么?错误直觉:"模型理解了句子然后预测"。矛盾:模型没有"理解"这个步骤,它就是做了一次前向计算得到分布。真正机制:预测下一个词 = 用当前所有词元算出下一个词元在词表上的概率分布。这是 LLM 的"唯一任务",后面所有能力都从这一个任务长出来(第五部分详谈)。承上启下:拿到分布后,实际"选"哪个词?下一章。`,
    keyTerms: 'Next Token Prediction, 概率分布, 前向计算',
    exp: 'experiments/python/03_softmax.py',
  },
  {
    file: '14-autoregressive.md', part: '第三部分 · 从表示到生成', title: '自回归:一个词接一个词',
    brief: `问题:模型怎么写出一整段话,而不只是一个词?错误直觉:"模型一次性想好整段话再输出"。矛盾:模型每次只预测一个词,没有"整段话"的概念。真正机制:自回归生成 = 预测一个词→把它拼回输入→再预测下一个→循环,直到停止符或长度上限。强调"每次都重新跑一遍前向(后续会讲 KV 缓存优化)"。图:生成循环。提示这解释了为什么模型有时会"跑题越走越远"。`,
    keyTerms: 'Autoregressive, 自回归, 停止符, 上下文长度',
    exp: 'experiments/python/05_sampling.py',
  },
  {
    file: '15-sampling.md', part: '第三部分 · 从表示到生成', title: '采样:温度、Top-k、Top-p',
    brief: `问题:同一个提示问两次,为什么回答不同?错误直觉:"模型每次都该给最优答案,所以该永远取概率最大的词"。矛盾:永远取最大(贪心)会让输出重复、死板,且数学上贪心未必通向全局最优序列。真正机制:从概率分布里"采样"。温度(Temperature)调节分布的尖锐程度(T→0 近似贪心,T 大更随机);Top-k 只在概率最高的 k 个里采;Top-p(核采样)在累积概率达 p 的最小集合里采。讲清三者各自控制什么。`,
    keyTerms: 'Sampling, Temperature, Top-k, Top-p, 贪心',
    exp: 'experiments/python/05_sampling.py',
  },

  // 第四部分:模型是怎么学会的
  {
    file: '16-loss.md', part: '第四部分 · 模型是怎么学会的', title: '训练的目标:预测与误差',
    brief: `问题:模型一开始是随机的,怎么"变好"?错误直觉:"多喂数据它自然就学会了"(不涉及误差)。矛盾:不告诉模型"你错在哪",它不会自动改进。真正机制:训练=给一段文本,让模型预测下一个词,把预测的概率分布和"真实下一个词"比较,用交叉熵(Cross Entropy)量化误差=损失(Loss)。讲清交叉熵的直觉(真实词的概率越大、损失越小)。强调"模型唯一在学的,就是降低这个预测误差"。`,
    keyTerms: 'Loss, Cross Entropy, 真实分布, 预测分布',
    exp: 'experiments/python/03_softmax.py',
  },
  {
    file: '17-gradient.md', part: '第四部分 · 模型是怎么学会的', title: '梯度:误差如何回传',
    brief: `问题:知道误差后,模型怎么知道该改哪些参数、往哪个方向改?错误直觉:"随机试,看哪个让损失变小"。矛盾:参数有几十亿,穷举/随机试不可行。真正机制:反向传播用链式法则算出"损失对每个参数的梯度"——梯度指向损失上升最快的方向,所以参数往反方向走一点点。先用一维/二维直觉(下山)讲清梯度方向与步长,再点到"链式法则把误差从输出层逐层传回每个参数"。`,
    keyTerms: 'Gradient, Backpropagation, 链式法则, 下山直觉',
    exp: 'experiments/python/06_gradient_descent.py',
  },
  {
    file: '18-optimizer.md', part: '第四部分 · 模型是怎么学会的', title: '优化器与学习率:一步步改参数',
    brief: `问题:有了梯度,每次改多少?错误直觉:"改得越多越快收敛"。矛盾:步子太大震荡发散,步子太小学不动。真正机制:学习率(Learning Rate)控制每步幅度=梯度×学习率;优化器(如 Adam)在纯梯度基础上加动量/自适应,让训练更稳更快。强调学习率是最关键的超参之一,过大过小都会废。点到 batch(用一小批数据算平均梯度)。`,
    keyTerms: 'Optimizer, Learning Rate, Adam, Batch, 参数更新',
    exp: 'experiments/python/06_gradient_descent.py',
  },
  {
    file: '19-training-loop.md', part: '第四部分 · 模型是怎么学会的', title: '训练循环:从数据到模型',
    brief: `问题:把前几步串起来,一次完整训练长什么样?错误直觉:"训练是个黑箱,放进去数据出来模型"。矛盾:不拆开看,无法理解训练失败/不稳定的原因。真正机制:训练循环=取一个 batch→前向算 logits→算交叉熵损失→反向算梯度→优化器更新参数→重复。图:完整闭环(Data→Forward→Loss→Backward→Gradient→Optimizer→Parameters)。强调这就是地图二。承上启下:但为什么这个简单循环能学出复杂能力?第五部分。`,
    keyTerms: 'Training Loop, Forward, Backward, 参数',
    exp: 'experiments/python/06_gradient_descent.py',
  },

  // 第五部分:能力从何而来
  {
    file: '20-why-next-token-works.md', part: '第五部分 · 能力从何而来', title: '为什么"预测下一个词"能学到一切',
    brief: `本章是认知枢纽。问题:任务这么简单(就是预测下一个词),为什么能学出语法、知识、推理、翻译、写代码?错误直觉:"模型被显式教了这些任务"。矛盾:预训练阶段没有任何标签说"这是语法题/翻译题",只有一个目标:预测下一个词。真正机制:要在一个庞大、多样的语料上把"预测下一个词"做到极低误差,模型被迫学习语料背后的规律——语法、事实、风格、推理模式——因为这些规律是降低预测误差的最有效手段。把"任务简单"和"学到的结构复杂"讲清:复杂结构是从"在巨量数据上把简单目标做到极致"中涌现的,不是被教的。严禁用"觉醒/意识/理解了"等神秘化措辞。`,
    keyTerms: 'Next Token Prediction, 预训练, 涌现(去神秘化), 规律',
    exp: '',
  },
  {
    file: '21-where-knowledge-lives.md', part: '第五部分 · 能力从何而来', title: '知识存在哪里',
    brief: `问题:模型知道"巴黎是法国首都",这个知识存在模型的什么地方?错误直觉:"模型里有一个知识数据库/一张表"。矛盾:模型没有数据库,只有参数和前向计算。真正机制:知识以分布式的方式编码在参数(权重)里——没有任何一个参数或神经元对应"巴黎=法国首都",而是大量参数共同构成的函数,在合适输入下产生正确输出。讲清"分布式表示"。这也解释了为什么知识会被记错(幻觉)、为什么很难精确"删除"一条知识。`,
    keyTerms: 'Weights, 分布式表示, 参数, 函数',
    exp: '',
  },
  {
    file: '22-generalization-hallucination.md', part: '第五部分 · 能力从何而来', title: '泛化、记忆与幻觉',
    brief: `问题:为什么模型能回答训练时没见过的问题(泛化),又会一本正经地编造(幻觉)?错误直觉:"模型要么是查记忆、要么是乱编,二选一"。矛盾:模型既不是纯查表也不是纯随机。真正机制:模型学的是"模式/规律",既能泛化到新输入(因为模式可外推),又会在缺乏可靠依据时按最像的模式"补全"——这就是幻觉的本质:统计上像真的、事实上是错的。讲清泛化(好的一面)与幻觉(同一机制的风险面)是同一枚硬币。区分"训练数据里的记忆"与"规律的外推"。`,
    keyTerms: 'Generalization, Hallucination, 模式, 记忆, 外推',
    exp: '',
  },
  {
    file: '23-scaling.md', part: '第五部分 · 能力从何而来', title: '规模变大,能力如何变化',
    brief: `问题:为什么更大的模型会出现更复杂的能力?错误直觉:"模型大到一定程度就觉醒了/有意识了"。矛盾:没有任何证据表明模型"觉醒";把能力跃迁说成意识是神秘化。真正机制:更大的参数量+更多更高质量的数据+更多计算,让模型能把"预测下一个词"做得更精细,从而捕捉更细粒度、更长程、更抽象的规律;某些能力在规模较小时表现弱、规模足够时才稳定可用(被称作"涌现能力",但这是对现象的描述,不是"觉醒")。强调:规模带来的是更精细的规律拟合,不是神秘质变。严禁"觉醒/意识"措辞。`,
    keyTerms: 'Scaling, 涌现能力, 参数量, 数据, 计算',
    exp: '',
  },

  // 第六部分:多模态
  {
    file: '24-image-into-model.md', part: '第六部分 · 多模态', title: '图片如何进入模型',
    brief: `问题:模型只会处理词元向量,那一张图片怎么进来?错误直觉:"模型先把图片转成文字描述(Caption),再处理文字"。矛盾:那样模型看到的就不是图而是文字,无法处理"这张图里左上角有没有裂纹"这种文字描述丢失的细节。真正机制:图像→切成图块(Patch)→每个图块用一个视觉编码器(ViT)变成一个向量=视觉词元(Visual Token)→这些视觉词元和文本词元一样进入 Transformer。强调:视觉词元是神经网络内部的向量表示,不是文字。图:像素→patch→视觉编码器→视觉词元→与文本词元并列。`,
    keyTerms: 'Patch, ViT, 视觉编码器, Visual Token',
    exp: '',
  },
  {
    file: '25-visual-token.md', part: '第六部分 · 多模态', title: '视觉词元不是图片描述',
    brief: `本章要狠狠拆一个误解。问题:Visual Token 到底是什么?错误直觉:"Visual Token 就是图片的关键词/物体标签/一句 Caption"。矛盾:如果视觉词元是文字标签,它就丢失了所有空间细节、无法支撑"在第几行第几个元件上有裂纹"这类判断。真正机制:Visual Token 是视觉编码器对每个图块产出的、可被后续注意力层层加工的高维向量;它携带的不是"这是裂纹"这种人类标签,而是足以让后续层通过注意力组合后做出判断的视觉信息。强调三遍:Visual Token ≠ 关键词,≠ Caption,≠ 物体框。`,
    keyTerms: 'Visual Token, Caption, 向量表示',
    exp: '',
  },
  {
    file: '26-alignment.md', part: '第六部分 · 多模态', title: '让两种模态对齐',
    brief: `问题:视觉词元和文本词元都是向量,但它们的"空间"不一样,怎么让模型知道一张裂纹图和"裂纹"这个词指的是同一回事?错误直觉:"靠人为标注一一对应"。矛盾:人工标注无法覆盖所有对齐,且模型需要的是表示层面的对齐而非查表。真正机制:通过训练让两种模态的表示对齐——常用对比学习(拉近匹配的图文对、推开不匹配的)或一个投影层(Projector)把视觉表示投到语言空间,再用大量图文数据训练。讲清"模态对齐"=让两种向量进入同一个语义空间。点到 cross-attention 也是一种让两种模态交互的方式。`,
    keyTerms: 'Modal Alignment, Projector, 对比学习, Cross-Attention, 图文对',
    exp: '',
  },
  {
    file: '27-attention-finds-region.md', part: '第六部分 · 多模态', title: '注意力如何"找到"裂纹',
    brief: `本章必须正面回答用户点名的经典疑问。问题:如果模型还不知道哪个视觉区域是"裂纹",它怎么 Attention 到那个区域?错误直觉A:"模型先识别出裂纹在哪,再 Attention 过去"。错误直觉B:"模型有个独立的位置检测器先定位"。矛盾:这把"寻找"和"理解"当成两个严格串行步骤,但识别裂纹本身就需要注意力——鸡生蛋。真正机制:所有视觉位置的当前隐藏状态都参与;语言问题(如"哪里有裂纹")形成 Query;Query 与所有视觉位置的 Key 计算相关度;相关权重自然形成;权重加权的视觉信息产生新表示;下一层继续在此基础上计算。"寻找"和"理解"是交织的、逐层精化的,不是先定位再理解。这是全书 attention 章节在多模态的延伸,务必呼应第 5 章"权重自然涌现"。`,
    keyTerms: 'Attention, Query, 相关度, 逐层精化',
    exp: '',
  },
  {
    file: '28-audio-video.md', part: '第六部分 · 多模态', title: '不止图像:音频与视频词元',
    brief: `问题:多模态只有图像吗?音频、视频怎么进来?错误直觉:"每种模态原理完全不同"。矛盾:看似不同,其实思路一致。真正机制:音频→切成短帧→编码成音频词元;视频→按时间切成帧/时空块→编码成视频词元;它们和图像词元、文本词元一样进入统一的 Transformer。讲清"不同模态 = 不同编码器 + 统一的词元表示空间",这也解释了为什么多模态模型可以有多个独立的编码模块再汇合。点到模态对齐对音频/视频同样适用。`,
    keyTerms: 'Audio Token, Video Token, 编码器, 统一表示',
    exp: '',
  },

  // 第七部分:记忆
  {
    file: '29-five-memories.md', part: '第七部分 · 模型到底有没有"记忆"', title: '五种"记忆"的本质区别',
    brief: `本章要画用户指定的那张图并彻底区分。问题:模型有"记忆"吗?——这个词被滥用到混乱。错误直觉:"Context、RAG、Memory、权重都算模型的记忆,差不多"。矛盾:它们机制、成本、持久性、可修改性完全不同,混为一谈会导致产品决策错误。真正机制:逐一定义——① 权重 Weights:训练形成的长期能力,改它要重新训练/微调;② 上下文 Context:本次推理直接看到的输入,随对话结束消失;③ RAG:运行时从外部知识源检索并塞进上下文,不改变权重;④ Memory:应用层把过去信息保存下来、在未来重新注入上下文;⑤ KV Cache:为推理效率保存的中间计算,不是"知识"。必须画图:用户问题→Context(由 权重+RAG+Memory+Tool结果 汇成)→LLM。强调"这些都叫记忆时极易混淆,但本质完全不同"。`,
    keyTerms: 'Weights, Context, RAG, Memory, KV Cache',
    exp: 'experiments/python/07_rag.py',
  },

  // 第八部分:Agent
  {
    file: '30-agent-essence.md', part: '第八部分 · Agent 与工具', title: 'Agent 的本质',
    brief: `本章要给 Agent 祛魅。问题:Agent 是不是一种神秘的新模型/更强的模型?错误直觉:"Agent = 更智能的模型/模型有了自主意识"。矛盾:Agent 用的是同一个 LLM,没有什么新模型。真正机制:Agent ≈ LLM + 状态 + 工具 + 循环 + 停止条件。画最小 agent loop:目标→LLM→选择动作→调用工具→获得观察→再次调用 LLM→直到完成。强调:智能不在"模型变强",在"这个循环的结构"。承上启下:循环里"调用工具"具体怎么发生?下一章。`,
    keyTerms: 'Agent, Agent Loop, 状态, 停止条件',
    exp: 'experiments/python/08_agent.py',
  },
  {
    file: '31-tool-calling.md', part: '第八部分 · Agent 与工具', title: '工具调用是怎么运行的',
    brief: `问题:LLM 怎么"调用"一个外部函数?它又不能真的去执行代码。错误直觉:"模型自己运行了那个函数"。矛盾:模型只是输出文本,不能真去执行。真正机制:工具调用 = 我们事先用 schema(名字、参数、描述)告诉模型有哪些工具;模型在需要时输出一段**结构化输出**(如 JSON,指定工具名和参数);**我们的程序**解析这段输出、真正执行函数、把结果作为"观察"拼回上下文、再次调用模型。强调:执行发生在模型外,模型只负责"决定调什么、传什么参数"。点出 Function Calling / Structured Output / Tool Schema 三个概念。`,
    keyTerms: 'Tool Calling, Function Calling, Structured Output, Tool Schema',
    exp: 'experiments/python/08_agent.py',
  },
  {
    file: '32-workflow-vs-agent.md', part: '第八部分 · Agent 与工具', title: 'Workflow、工具调用、Agent 的区别',
    brief: `问题:写个 if-else 调几次 API、加个工具调用、做个 Agent,到底差在哪?错误直觉:"用了工具调用就是 Agent""Agent 一定比 Workflow 强"。矛盾:概念被市场混淆。真正机制:① 工具调用只是一种能力(模型输出结构化调用),本身不是 Agent;② Workflow=流程是预先写死的(步骤确定),稳定可控;③ Agent=流程由模型在循环中动态决定下一步,更灵活但更不可控、更贵更慢。讲清三者关系:Workflow≠Agent,Tool Calling≠Agent,Agent≠更强模型。给选型直觉(什么时候该用 Workflow,什么时候才值得上 Agent)。`,
    keyTerms: 'Workflow, Agent, Tool Calling, Planner, Executor',
    exp: 'experiments/python/08_agent.py',
  },

  // 第九部分:工程
  {
    file: '33-product-skeleton.md', part: '第九部分 · 真实 AI 产品的工程', title: '一个 AI 产品的骨架',
    brief: `问题:从"能调 API"到"一个真实产品",中间多了什么?错误直觉:"产品就是套个 UI 在 API 外面"。矛盾:真实产品要在每次请求前组装一大堆东西、在响应后做一大堆处理。真正机制:画用户指定的产品骨架图——User→Gateway,网关要汇合 System Prompt、Context 管理、RAG、Memory、Tools、Safety、Model Router→LLM→Streaming→User。逐一点名:System Prompt 设定角色与边界、Context Management 控制窗口、Streaming 提升首字延迟体验、Model Routing 按任务选大/小模型以平衡延迟与成本、Token Cost 与 Latency 是核心指标、Cache(含 KV Cache)降本。`,
    keyTerms: 'System Prompt, Context Management, Streaming, Model Routing, Latency, Token Cost, Cache',
    exp: '',
  },
  {
    file: '34-rag-engineering.md', part: '第九部分 · 真实 AI 产品的工程', title: 'RAG 工程化',
    brief: `问题:第 29 章说 RAG 是"检索后塞进上下文",听起来很简单,为什么工程上很难?错误直觉:"把文档切块、算向量、搜最近邻就够了"。矛盾:朴素 RAG 召回质量差、噪声多,直接答非所问。真正机制:讲完整链路——文档切分(chunking)、向量化(embedding)、存向量库、用户问题向量化、向量检索(召回 top-n)、**重排(Reranking)** 用更强模型对召回结果精排、再把最相关的几段拼进上下文。强调 reranking 是质量关键之一;以及 chunk 大小、重叠、元数据过滤都影响效果。`,
    keyTerms: 'RAG, 向量检索, Reranking, Chunking, 向量库',
    exp: 'experiments/python/07_rag.py',
  },
  {
    file: '35-safety-eval-observability.md', part: '第九部分 · 真实 AI 产品的工程', title: '安全、评估与可观测性',
    brief: `问题:产品上线后,怎么知道它"答得对不对、有没有说出危险的话"?错误直觉:"人肉看几条样本就行"。矛盾:LLM 输出是非确定性的,人工抽检覆盖不了长尾。真正机制:① 安全护栏 Guardrails=在输入/输出层加规则或分类模型,拦截越权、泄敏、有害内容(输入侧 prompt 注入、输出侧涉敏);② 评估 Evaluation=用一批有标准答案/判据的任务集自动打分(LLM-as-judge、人工标注、回归集),持续跟踪质量;③ 可观测性 Observability=记录每次请求的 prompt/响应/工具调用/延迟/成本/拒答,用于排障与改进。强调这三件事是"把 demo 变成产品"的硬工程。`,
    keyTerms: 'Guardrails, Evaluation, Observability, LLM-as-judge',
    exp: '',
  },

  // 第十部分:本地与云
  {
    file: '36-local-cloud.md', part: '第十部分 · 本地与云', title: '本地小模型 + 云大模型',
    brief: `本章要实现用户指定的本地+云架构。问题:为什么不全用云端大模型?错误直觉:"本地模型没用,云模型又快又好"。矛盾:隐私数据(身份证、病历、商业机密)发到云端有合规与安全风险;且很多简单任务用大模型是浪费成本和延迟。真正机制:画架构图——User→本地运行时(本地小模型+本地文件+本地 RAG+本地 Memory+隐私过滤+Context Builder)→(必要时)云端大模型→本地后处理→User。讲清:小模型适合本地(参数少、可量化、低延迟、断网可用)承担分类/提取/路由/脱敏;大模型在云端处理需要强能力的复杂推理;**Context Builder** 组装上下文,**Model Router** 决定哪些去云;**数据脱敏**——把敏感字段替换成可逆占位符(如 622202xxxxxxxxxx→<CARD_01>),发占位符给云端,云端返回后本地还原,使云端从未获得真实敏感字段。强调这是隐私与能力的工程平衡。`,
    keyTerms: 'Local AI, Cloud AI, Context Builder, Model Router, 数据脱敏, 占位符',
    exp: '',
  },

  // 第十一部分:边界
  {
    file: '37-tuning-vs-rag.md', part: '第十一部分 · 训练、微调、RAG 的边界', title: '改参数还是改上下文',
    brief: `本章要彻底解决初学者最大的混淆。问题:要让模型"知道新知识/会新行为",到底该训练、微调、RAG、还是改 Prompt?错误直觉:"都差不多,微调一下最省事"。矛盾:它们改的东西、成本、适用场景完全不同。真正机制:逐一区分——① Training:从零/继续改变全部参数(成本极高);② Fine-tuning(SFT 等):在已有模型上继续改参数;LoRA/QLoRA 只改少量低秩参数(高效),Full FT 改全部,Distillation 用大模型蒸馏小模型;③ RAG:不改任何参数,把外部知识放进上下文;④ Prompt:控制本次推理输入;⑤ Memory:保存过去信息并在未来重新注入。给决策直觉:知识更新→RAG;行为/风格/格式→微调;一次性指令→Prompt;跨会话连续性→Memory。强调"Quantization 既是压缩手段也常配合微调(QLoRA)",但量化本身主要讲下一章。`,
    keyTerms: 'Training, Fine-tuning, SFT, LoRA, QLoRA, Distillation, RAG, Prompt, Memory',
    exp: '',
  },
  {
    file: '38-quantization.md', part: '第十一部分 · 训练、微调、RAG 的边界', title: '量化:用更少的位数装下模型',
    brief: `问题:一个几十 GB 的模型怎么塞进手机/笔记本/单卡?错误直觉:"压缩就是损失精度、效果暴跌"。矛盾:研究表明很多权重用更少位数表示,质量下降很小但体积/内存/速度大幅改善。真正机制:量化=把高精度浮点(FP32/FP16/BF16)用更少位数(INT8/INT4)近似表示。讲清数值精度阶梯(FP32→FP16→BF16→INT8→INT4)各自的位数与权衡:位数越少体积越小、越快,但精度损失越大;BF16 与 FP16 的动态范围差异。强调量化是"用可接受的精度换巨大的效率/显存收益",是本地推理和大规模部署的关键。`,
    keyTerms: 'Quantization, FP32, FP16, BF16, INT8, INT4, 显存',
    exp: '',
  },

  // 第十二部分:推理系统
  {
    file: '39-inference-system.md', part: '第十二部分 · 推理系统', title: '运行模型 ≠ 训练模型',
    brief: `本章要补大多数教程缺的一块。问题:训练好的模型,怎么"跑起来"给千万用户用?错误直觉:"训练完了直接加载就能高效服务"。矛盾:训练只产出权重;高效服务是另一个工程难题。真正机制:讲推理两阶段——① Prefill(预填充):一次性吃下整个 prompt,算出并缓存每层的 K/V;② Decode(解码):逐个生成新词元,复用缓存的 K/V 避免重算。这就是 KV Cache。讲清关键指标:TTFT(首字延迟,主要受 prefill 影响)、Tokens/s(生成速度,受 decode 影响)。点出 batching(把多个请求合并)、context length(能看多长上下文)、quantization(降显存提速)、GPU 显存(权重+KV cache 都占显存)。强调"训练模型"和"运行模型"是两个完全不同的工程问题。图:Prompt→Prefill→KV Cache→Decode→Token→Decode→…。`,
    keyTerms: 'Prefill, Decode, KV Cache, TTFT, Tokens/s, Batch, Context Length, GPU Memory',
    exp: '',
  },

  // 第十三部分:动手实现
  {
    file: '40-level1-experiments.md', part: '第十三部分 · 动手实现', title: 'Level 1:八个纯 Python 实验',
    brief: `本章是实验导览(结构可灵活,不必严格 10 节)。目标:把 experiments/python/ 下八个实验串成一条理解链,告诉读者每个实验对应哪一章、运行后该观察到什么、连起来证明了什么。八个实验:01_tokenizer(分词)、02_embedding(嵌入与相似度)、03_softmax(softmax 与温度)、04_attention(单头注意力)、05_sampling(采样策略)、06_gradient_descent(梯度下降)、07_rag(极简向量检索)、08_agent(最小 agent loop)。每个给:运行命令 + 你会看到什么 + 对应章节 + 它澄清的直觉。强调"纯 Python、几十行、能直接跑、不追求性能"是为了理解。承上启下:Level 2 用 PyTorch 搭一个完整的 Mini LLM,下一章。`,
    keyTerms: 'Level 1, 纯 Python, 实验',
    exp: 'experiments/python/(全部)',
  },
  {
    file: '41-mini-llm.md', part: '第十三部分 · 动手实现', title: 'Mini LLM:用 PyTorch 从零搭建',
    brief: `本章是全书终点闭环。目标:带读者走一遍 mini_llm/ 的完整实现与运行链,把全书所有概念在一台"可以运行的 LLM"上闭合。结构可灵活。讲清:目录(tokenizer/embedding/attention/block/model/dataset/train/generate 各自职责)→ 运行链(Text→Tokenizer→Embedding→Transformer→Logits→Loss→Backward→Update)→ 训练完成后生成链(Prompt→Model→Next Token→Append→继续生成)。强调这是"整本教程的最终闭环"。给具体的运行命令(python mini_llm/train.py;python mini_llm/generate.py)+ 预期观察(loss 下降、能生成像样的文本片段)+ 这证明了什么。诚实说明:这是个玩具级模型(字符级、小数据、小参数),目的是理解,不是实用。`,
    keyTerms: 'Mini LLM, PyTorch, 训练, 生成, 闭环',
    exp: 'mini_llm/(全部)',
  },
]

phase('Draft')

// 并发控制:同时最多 CONC 个章节 agent 并行(按用户要求压低并发,默认 3)
const CONC = 3

async function runPool(items, worker) {
  const out = new Array(items.length)
  let next = 0
  await Promise.all(Array.from({ length: CONC }, async () => {
    while (true) {
      const i = next++
      if (i >= items.length) return
      try { out[i] = await worker(items[i], i) }
      catch (e) { out[i] = { file: items[i].file, status: `ERROR: ${String(e).slice(0, 200)}` } }
    }
  }))
  return out
}

let done = 0
const results = await runPool(chapters, async (c) => {
  const r = await agent(
    [
      `你是《Hello LLM》(一本面向初学者、用图解和实验解释大语言模型的中文在线书)的章节作者。`,
      `第一件事:用 Read 工具完整读取并严格遵守写作规范:${GUIDE}`,
      ``,
      `现在撰写第 ${chapters.indexOf(c) + 1} 章中的一章(按章节表总数计)。`,
      `输出文件(必须用 Write 工具写入,绝对路径):${DIR}\\${c.file}`,
      `所属部分:${c.part}`,
      `章标题(文件第一行写为 "# ${c.title}"):${c.title}`,
      ``,
      `本章必须覆盖的要点(用规范里的 10 节模板组织正文;此要点是内容指引,不是字面提纲,你要写出连贯成书的一章):`,
      c.brief,
      ``,
      `关键术语(用规范术语表的中文译名,首次出现用"中文(English)"形式):${c.keyTerms}`,
      c.exp ? `对应实验(在"最小实验"一节引用它,写清运行命令+你会看到什么+这说明了什么,不要照抄代码):${c.exp}` : `本章无对应单一实验脚本("最小实验"一节可用思想实验/小演示/回指相关章节的实验代替)。`,
      ``,
      `硬性重申(违反即不合格):`,
      `- 严禁拟人化:模型不会"思考/知道/意识到/决定/看到(语义上)";不要写"模型决定…""模型意识到…"。`,
      `- 严禁把某一维度/某个 attention head 钉死成某种人类可命名的语义功能。`,
      `- 先讲问题再讲术语;每章必须有"错误直觉→矛盾→真正机制"这条线。`,
      `- 必须至少有一个 Mermaid 信息流图(在第 5 节,必要时其它节也可加图)。`,
      `- 数学放在"技术对应"节,前文先建直觉;公式用 KaTeX。`,
      `- 篇幅 1800–3000 中文字(不含代码/图)。宁缺毋滥,不要凑字数。`,
      `- 完全原创,不得抄袭 hello-algo 或任何现有教程的文字/目录。`,
      ``,
      `完成后只返回一行,格式:WROTE ${c.file} <正文中文字符数估算>`,
    ].join('\n'),
    { label: `ch:${c.file}`, phase: 'Draft', agentType: 'general-purpose' }
  ).then((s) => ({ file: c.file, status: String(s).trim() }))
    .catch((e) => ({ file: c.file, status: `ERROR: ${String(e).slice(0, 200)}` }))
  done++
  log(`[${done}/${chapters.length}] ${r.status}`)
  return r
})

const ok = results.filter(Boolean).filter((r) => /WROTE/.test(r.status))
const bad = results.filter(Boolean).filter((r) => !/WROTE/.test(r.status))
log(`完成 ${ok.length}/${chapters.length} 章;异常 ${bad.length}`)
return { total: chapters.length, written: ok.length, ok: ok, failed: bad }
