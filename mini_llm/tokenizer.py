"""tokenizer.py —— 字符级分词器。

为了把"机制"看清,Mini LLM 用最朴素的字符级分词:训练文本里的每一个汉字/字符就是一个词元。
真实模型用 BPE 等子词分词(见 experiments/python/01_tokenizer.py),但字符级足以展示完整闭环。
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")


class CharTokenizer:
    def __init__(self, text):
        chars = sorted(set(text))
        self.stoi = {ch: i for i, ch in enumerate(chars)}   # 字符 -> 词元 ID
        self.itos = {i: ch for i, ch in enumerate(chars)}   # 词元 ID -> 字符
        self.vocab_size = len(chars)

    def encode(self, s):
        return [self.stoi[c] for c in s if c in self.stoi]

    def decode(self, ids):
        return "".join(self.itos[i] for i in ids)
