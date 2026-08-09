"""model.py —— Mini LLM:把前面的积木组装成一台"可以运行的 LLM"。

结构:嵌入 -> N 个 Transformer 块 -> 层归一化 -> 输出头(投影到词表)= Logits。
这是第 10 章的"搭积木",也是全书地图一(模型内部)的完整骨架。
"""
import torch.nn as nn
from embedding import TokenPositionEmbedding
from block import TransformerBlock


class MiniLLM(nn.Module):
    def __init__(self, vocab_size, d_model=64, n_heads=4, n_layers=2, d_ff=256, max_len=256):
        super().__init__()
        self.embed = TokenPositionEmbedding(vocab_size, d_model, max_len)
        self.blocks = nn.Sequential(
            *[TransformerBlock(d_model, n_heads, d_ff) for _ in range(n_layers)]
        )
        self.ln_f = nn.LayerNorm(d_model)
        self.head = nn.Linear(d_model, vocab_size)   # 输出每个候选词元的 Logits

    def forward(self, idx, targets=None):
        x = self.embed(idx)              # (B, T, d_model)
        x = self.blocks(x)               # 一层层加工
        x = self.ln_f(x)
        logits = self.head(x)            # (B, T, vocab_size)
        loss = None
        if targets is not None:          # 训练时算交叉熵损失(第 16 章)
            B, T, V = logits.shape
            loss = nn.functional.cross_entropy(logits.view(-1, V), targets.view(-1))
        return logits, loss
