"""05_sampling.py —— 采样策略:贪心 / 温度 / Top-k / Top-p 的最小演示。

运行:
    python experiments/python/05_sampling.py

你会看到:
- 同一个概率分布,不同采样策略选出的词不同。
- 温度、Top-k、Top-p 各自如何重塑/裁剪分布。
- 为什么永远取最大(贪心)会让输出死板、重复。
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")  # Windows 控制台默认 GBK,强制 UTF-8 避免打印特殊字符报错

import numpy as np

rng = np.random.default_rng(7)
vocab = ["的", "是", "在", "和", "了", "有", "人", "我"]
logits = np.array([3.2, 2.0, 1.5, 0.8, 0.3, 0.0, -0.5, -1.0])


def softmax(x):
    x = x - x.max()
    e = np.exp(x)
    return e / e.sum()


def greedy(p):
    return vocab[int(np.argmax(p))]


def sample_temp(logits, T):
    return vocab[int(rng.choice(len(logits), p=softmax(logits / T)))]


def sample_top_k(logits, k):
    idx = np.argsort(logits)[-k:]                 # 只保留分数最高的 k 个
    mask = np.full_like(logits, -1e9)
    mask[idx] = logits[idx]
    return vocab[int(rng.choice(len(logits), p=softmax(mask)))]


def sample_top_p(logits, p):
    order = np.argsort(logits)[::-1]
    sorted_p = softmax(logits)[order]
    cum = np.cumsum(sorted_p)
    keep = order[cum <= p]
    if keep.size == 0:
        keep = order[:1]                          # 至少保留概率最高的一个
    mask = np.full_like(logits, -1e9)
    mask[keep] = logits[keep]
    return vocab[int(rng.choice(len(logits), p=softmax(mask)))]


print("贪心永远选:", greedy(softmax(logits)), "\n")
print("连续 6 次采样的结果(每次都可能不同):")
for _ in range(6):
    t = sample_temp(logits, 0.8)
    k = sample_top_k(logits, 3)
    p = sample_top_p(logits, 0.6)
    print(f"  温度0.8 -> {t}  |  Top-3 -> {k}  |  Top-p0.6 -> {p}")

print("\n观察:贪心永远输出'的';而采样策略让低概率词也有机会被选中。")
print("这正是'同一个提示、问两次却得到不同回答'的根本原因。")
