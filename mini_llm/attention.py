"""attention.py —— 因果多头自注意力(Causal Multi-Head Self-Attention)。

这是全书枢纽(第 5–7 章)的最小实现:
- 每个位置生成 Q/K/V;
- Q 与所有位置的 K 点积得相关度,除以 √head_dim 稳定数值;
- 因果掩码把"看向未来"的分数压成 -inf,softmax 后权重为 0(第 6 章);
- 多头:把 d_model 切成 n_heads 组并行算(第 7 章)。
"""
import math
import torch
import torch.nn as nn
import torch.nn.functional as F


class CausalSelfAttention(nn.Module):
    def __init__(self, d_model, n_heads):
        super().__init__()
        assert d_model % n_heads == 0
        self.n_heads = n_heads
        self.head_dim = d_model // n_heads
        self.qkv = nn.Linear(d_model, 3 * d_model)     # 一次算出 Q/K/V
        self.proj = nn.Linear(d_model, d_model)         # 把多头结果投回 d_model

    def forward(self, x):                               # x: (B, T, d_model)
        B, T, C = x.shape
        q, k, v = self.qkv(x).split(C, dim=-1)          # 各 (B, T, C)
        # 重排成 (B, n_heads, T, head_dim)
        q = q.view(B, T, self.n_heads, self.head_dim).transpose(1, 2)
        k = k.view(B, T, self.n_heads, self.head_dim).transpose(1, 2)
        v = v.view(B, T, self.n_heads, self.head_dim).transpose(1, 2)

        scores = (q @ k.transpose(-2, -1)) / math.sqrt(self.head_dim)   # (B, h, T, T)
        mask = torch.triu(torch.ones(T, T, device=x.device, dtype=torch.bool), diagonal=1)
        scores = scores.masked_fill(mask, float("-inf"))                # 遮住未来
        attn = F.softmax(scores, dim=-1)                                 # 权重自然涌现
        out = attn @ v                                                   # (B, h, T, head_dim)
        out = out.transpose(1, 2).contiguous().view(B, T, C)             # 拼回多头
        return self.proj(out)
