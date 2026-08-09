"""embedding.py —— 词元嵌入 + 位置嵌入。

把"词元 ID"和"它在序列中的位置"都变成向量,并相加。
结果就是 Transformer 能消费的输入:每个位置一个 d_model 维向量。
(见书:第 3 章嵌入、第 4 章位置编码。)
"""
import torch.nn as nn


class TokenPositionEmbedding(nn.Module):
    def __init__(self, vocab_size, d_model, max_len):
        super().__init__()
        self.tok = nn.Embedding(vocab_size, d_model)   # 词元 -> 向量(查表)
        self.pos = nn.Embedding(max_len, d_model)      # 位置 -> 向量

    def forward(self, idx):                            # idx: (B, T) 的词元 ID
        B, T = idx.shape
        positions = torch.arange(T, device=idx.device)
        return self.tok(idx) + self.pos(positions)     # 相加 = 同一个词在不同位置向量不同


import torch  # 放后面也能用;arange 需要 torch
