"""06_gradient_descent.py —— 梯度下降的最小演示。

运行:
    python experiments/python/06_gradient_descent.py

你会看到:
- 损失函数、梯度、参数更新的完整循环。
- 学习率太大 -> 震荡发散;太小 -> 学得慢。

这里用一维函数把"梯度下降"这件事看得清清楚楚;
真实模型里把"一个 x"换成"几十亿个参数",原理一模一样(只是规模不同)。
"""


import sys
sys.stdout.reconfigure(encoding="utf-8")  # Windows 控制台默认 GBK,强制 UTF-8 避免打印特殊字符报错


def f(x):       # 目标函数:最小值在 x=3
    return (x - 3) ** 2


def grad(x):    # 导数(链式法则的最简单情形):梯度指向"上升最快"的方向
    return 2 * (x - 3)


def train(lr, steps=30, x0=0.0):
    x = x0
    history = []
    for _ in range(steps):
        g = grad(x)
        x = x - lr * g          # 关键一步:沿梯度"反方向"走一小步
        history.append(f(x))
    return x, history


for lr in [0.05, 0.1, 1.1]:
    x, hist = train(lr)
    head = [round(h, 3) for h in hist[:3]]
    tail = [round(h, 3) for h in hist[-3:]]
    print(f"学习率 lr={lr}: 最终 x={x:.4f}, 损失={hist[-1]:.6f}")
    print(f"   损失曲线  前3步 {head}  末3步 {tail}")

print("\n观察:lr=0.1 平滑收敛到 3;lr=0.05 稳但慢;lr=1.1 太大,")
print("在最小值两侧来回震荡甚至发散。这就是'学习率是最关键超参数'的直观来源。")
