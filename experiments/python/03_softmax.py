"""03_softmax.py —— Softmax、温度、交叉熵的最小演示。

运行:
    python experiments/python/03_softmax.py

你会看到:
1. 把任意分数(Logits)变成"加起来等于 1"的概率分布。
2. 温度(Temperature)如何改变分布的尖锐/平均程度。
3. 交叉熵:对真实词的预测概率越高,损失越低——这就是训练要最小化的目标。
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")  # Windows 控制台默认 GBK,强制 UTF-8 避免打印特殊字符报错

import numpy as np


def softmax(logits):
    x = np.asarray(logits, dtype=float)
    x = x - x.max()           # 数值稳定:减去最大值,结果不变但避免 exp 溢出
    e = np.exp(x)
    return e / e.sum()


vocab = ["猫", "狗", "鸟", "车"]
logits = [2.0, 1.0, 0.1, -1.0]

print("【1】Logits -> 概率分布")
print("  Logits :", logits)
print("  概率   :", np.round(softmax(logits), 3).tolist())
print("  argmax :", vocab[int(np.argmax(logits))], "(但模型不一定总选它,见采样章节)\n")

print("【2】温度 T 的影响(对 logits 先除以 T 再 softmax)")
for T in [0.5, 1.0, 2.0]:
    p = softmax(np.array(logits) / T)
    print(f"  T={T}: {np.round(p, 3).tolist()}")
print("  T 越小越尖锐(越确定),T 越大越平均(越随机)。\n")

print("【3】交叉熵损失(假设真实下一个词是'猫',id=0)")


def cross_entropy(logits, true_id):
    p = softmax(logits)
    return -float(np.log(p[true_id] + 1e-12))


for pred in [[2.0, 1.0, 0.1, -1.0], [0.5, 0.4, 0.3, 0.2], [5.0, 0.0, 0.0, 0.0]]:
    print(f"  logits {pred} -> 损失 = {cross_entropy(pred, 0):.3f}")
print("  观察:对真实词'猫'打得分越高,损失越低。训练就是在压低这个数。")
