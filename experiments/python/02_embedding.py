"""02_embedding.py —— 嵌入向量(Embedding)与相似度的最小演示。

运行:
    python experiments/python/02_embedding.py

你会看到:
1. 词元 ID 通过一张"查表"变成高维向量(嵌入)。
2. 用余弦相似度衡量向量之间的方向接近程度。
3. 加上"位置编码"后,同一个词在不同位置会得到不同向量。

诚实说明:本文件用种子随机向量模拟"已经训练好的嵌入",只为展示机制;
这些随机向量之间的相似度不会真的反映语义——真实模型里,语义结构是训练学出来的。
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")  # Windows 控制台默认 GBK,强制 UTF-8 避免打印特殊字符报错

import numpy as np

rng = np.random.default_rng(0)

# 假装这是一个训练好的词表与对应的嵌入矩阵(行=词,列=维度)
vocab = ["猫", "狗", "汽车", "卡车", "苹果", "跑", "追"]
V, d = len(vocab), 8
embedding = rng.normal(size=(V, d))  # 模拟"训练学到的"向量
id_of = {w: i for i, w in enumerate(vocab)}

print("【1】词元 ID -> 嵌入向量(就是一次查表)")
for w in ["猫", "汽车"]:
    idx = id_of[w]
    print(f"  {w}(id={idx}) -> {np.round(embedding[idx], 2).tolist()}")


def cosine(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))


print("\n【2】余弦相似度(越接近 1 方向越一致)")
for a, b in [("猫", "狗"), ("猫", "汽车"), ("汽车", "卡车"), ("苹果", "跑"), ("猫", "苹果")]:
    s = cosine(embedding[id_of[a]], embedding[id_of[b]])
    print(f"  sim({a},{b}) = {s:+.3f}")
print("  (这些值是随机的、无语义;真实模型里训练会把'猫/狗'拉近、'猫/汽车'推远。)")

print("\n【3】位置编码:同一个词在不同位置 -> 不同向量")
seq_len = 4
pos_enc = rng.normal(size=(seq_len, d))  # 每个位置一个不同的偏移向量
idx = id_of["猫"]
v0 = embedding[idx] + pos_enc[0]
v3 = embedding[idx] + pos_enc[3]
print(f"  '猫' 在位置0 与 位置3 的余弦相似度 = {cosine(v0, v3):+.3f}")
print("  (不再是 1.0,说明'位置'这一信息已经被加进向量里,'狗咬人'与'人咬狗'因此可区分。)")
