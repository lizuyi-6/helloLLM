"""block.py —— 前馈网络(FFN)与一个 Transformer 块。

一个 Transformer 块(第 8–10 章):
    x -> LayerNorm -> 注意力 -> +残差
      -> LayerNorm -> FFN     -> +残差 -> 输出
残差连接 + 层归一化让深网络可训练(第 9 章)。
"""
import torch.nn as nn
from attention import CausalSelfAttention


class FeedForward(nn.Module):
    """每个位置独立过的小 MLP(第 8 章)。"""
    def __init__(self, d_model, d_ff):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(d_model, d_ff),
            nn.GELU(),
            nn.Linear(d_ff, d_model),
        )

    def forward(self, x):
        return self.net(x)


class TransformerBlock(nn.Module):
    def __init__(self, d_model, n_heads, d_ff):
        super().__init__()
        self.ln1 = nn.LayerNorm(d_model)
        self.attn = CausalSelfAttention(d_model, n_heads)
        self.ln2 = nn.LayerNorm(d_model)
        self.ff = FeedForward(d_model, d_ff)

    def forward(self, x):
        x = x + self.attn(self.ln1(x))    # 残差:把输入加回输出
        x = x + self.ff(self.ln2(x))      # 残差:让信息有"高速公路"
        return x
