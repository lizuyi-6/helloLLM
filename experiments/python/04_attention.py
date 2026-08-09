"""04_attention.py —— 单头自注意力(Self-Attention)的最小演示。

运行:
    python experiments/python/04_attention.py

你会看到:
1. 每个位置同时生成 Q / K / V 三个向量。
2. 用每个位置的 Q 去和所有位置的 K 点积,得到"相关度";softmax 后变成"注意力权重"。
3. 用权重对所有位置的 V 加权求和,得到每个位置的新表示。
4. 加上因果掩码(Causal Mask)后,每个位置只能看到自己和左边。

核心直觉:模型并不预先知道哪里重要——权重是算出来的,自然涌现的。
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")  # Windows 控制台默认 GBK,强制 UTF-8 避免打印特殊字符报错

import numpy as np

rng = np.random.default_rng(1)
seq_len, d = 5, 8

# 假装这是一句话的 5 个词元嵌入(已含位置信息)
x = rng.normal(size=(seq_len, d))

# Q/K/V 投影矩阵(真实模型里是训练出来的参数)
Wq = rng.normal(size=(d, d))
Wk = rng.normal(size=(d, d))
Wv = rng.normal(size=(d, d))

Q = x @ Wq
K = x @ Wk
V = x @ Wv

# 相关度分数 = Q · Kᵀ / √d (√d 是为了控制数值方差)
scores = Q @ K.T / np.sqrt(d)
print("【1】相关度矩阵 Q·Kᵀ/√d(行=当前位置,列=被关注位置):")
print(np.round(scores, 2))

# softmax 成权重(每行加和=1)
w = scores - scores.max(axis=1, keepdims=True)
weights = np.exp(w) / np.exp(w).sum(axis=1, keepdims=True)
out = weights @ V
print("\n【2】注意力权重矩阵(每行加和=1)——'关注'是算出来的,不是先验的:")
print(np.round(weights, 2))
print("\n【3】每个位置的新表示 = 用上面权重对 V 加权求和,形状:", out.shape)

# 因果掩码:把"看向未来"的分数压成大负数 -> softmax 后权重≈0
print("\n【4】因果掩码(上三角=未来,置为大负数):")
mask = np.triu(np.ones((seq_len, seq_len), dtype=bool), k=1)
scores_m = scores.copy()
scores_m[mask] = -1e9
wm = scores_m - scores_m.max(axis=1, keepdims=True)
weights_m = np.exp(wm) / np.exp(wm).sum(axis=1, keepdims=True)
print(np.round(weights_m, 2))
print("  下三角才有非零值:生成第 i 个词时,它看不到第 i+1 及之后的词。")
