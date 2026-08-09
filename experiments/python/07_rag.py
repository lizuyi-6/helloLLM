"""07_rag.py —— 极简 RAG(检索增强生成)的最小演示。

运行:
    python experiments/python/07_rag.py

你会看到:
- 文档切块 -> 向量化 -> 存起来。
- 用问题检索最相关的几块,拼进上下文。
- 一个极简"重排(reranking)":用关键词重叠对召回结果再排一次。

诚实说明:这里用"词袋哈希向量"代替真实嵌入,只为展示检索机制,
不代表真实嵌入的语义质量。真实 RAG 还会用更强的 reranker 模型。
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")  # Windows 控制台默认 GBK,强制 UTF-8 避免打印特殊字符报错

import numpy as np

docs = [
    "Transformer 用自注意力让序列中每个位置互相参考",
    "梯度下降沿损失下降的方向一步步更新参数",
    "词元 token 是分词器切出的离散单位",
    "KV 缓存让自回归生成不必每步重算历史",
    "交叉熵衡量预测分布和真实标签之间的差距",
]


def bow_vec(text, dim=64):
    """确定性词袋哈希向量:把句子映射成固定维度向量(教学用,非真实嵌入)。"""
    v = np.zeros(dim)
    for ch in text:
        if ch in " 的让是":
            continue
        h = sum(map(ord, ch)) % dim
        v[h] += 1
    return v


doc_vecs = [bow_vec(d) for d in docs]


def cosine(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))


def retrieve(query, k=2):
    qv = bow_vec(query)
    scored = sorted(range(len(docs)), key=lambda i: -cosine(qv, doc_vecs[i]))
    candidates = scored[: k * 2]                       # 先粗召回
    q_tokens = set(query.replace(" ", ""))
    candidates.sort(key=lambda i: -len(q_tokens & set(docs[i])))  # 再用关键词重叠重排
    return candidates[:k]


query = "注意力机制是怎么计算的"
hits = retrieve(query, k=2)
print("问题:", query)
print("检索到的文档块:")
for i in hits:
    print(f"  [{i}] {docs[i]}")

context = "\n".join(f"[{i}] {docs[i]}" for i in hits)
print("\n把上面这些拼成'上下文',连同问题一起喂给模型:\n" + context)
print("\n观察:RAG 没有改动模型的任何参数,它只是在推理时把检索到的知识塞进上下文。")
