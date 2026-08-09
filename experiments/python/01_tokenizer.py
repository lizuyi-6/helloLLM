"""01_tokenizer.py —— 把文字切成词元(Token)的最小演示。

运行:
    python experiments/python/01_tokenizer.py

你会看到:
1. 字符级分词:每个字符一个词元。
2. 一个极简 BPE:从语料统计相邻符号对、合并最高频对,逐步生成子词词表。
3. 用学到的合并规则给新文本分词,观察"同一个词在不同位置切成不同子词"。

本文件只追求"看得见机制",不追求性能或覆盖率。
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")  # Windows 控制台默认 GBK,强制 UTF-8 避免打印特殊字符报错

from collections import Counter

# ---------- 1. 字符级分词 ----------
text = "hello world"
print("【1】字符级分词")
print("原文  :", text)
print("词元  :", list(text))
print("词元数:", len(list(text)), "(字符级时词元数 = 字数,但更高级的分词器不是这样)\n")

# ---------- 2. 极简 BPE ----------
# 语料(若干单词及其出现次数)
corpus_words = ["low", "lower", "newest", "widest", "newest", "low", "lowest", "low"]
word_freqs = Counter(corpus_words)


def to_symbols(word):
    return tuple(list(word) + ["</w>"])  # </w> 表示词界


splits = {w: to_symbols(w) for w in word_freqs}


def pair_counts(splits, word_freqs):
    pairs = Counter()
    for w, syms in splits.items():
        for i in range(len(syms) - 1):
            pairs[(syms[i], syms[i + 1])] += word_freqs[w]
    return pairs


num_merges = 6
merges = []
print("【2】极简 BPE 合并过程(每次合并语料里最高频的相邻符号对):")
for step in range(num_merges):
    pairs = pair_counts(splits, word_freqs)
    if not pairs:
        break
    best = pairs.most_common(1)[0][0]
    merges.append(best)
    new_splits = {}
    for w, syms in splits.items():
        out_syms, i = [], 0
        while i < len(syms):
            if i < len(syms) - 1 and (syms[i], syms[i + 1]) == best:
                out_syms.append(syms[i] + syms[i + 1])
                i += 2
            else:
                out_syms.append(syms[i])
                i += 1
        new_splits[w] = tuple(out_syms)
    splits = new_splits
    sample = {w: splits[w] for w in list(word_freqs)[:3]}
    print(f"  第{step + 1}次合并: {best} -> '{best[0] + best[1]}'   样例 {sample}")

vocab = sorted({s for syms in splits.values() for s in syms})
print("\n学到的(部分)词表:", vocab)
print("合并规则顺序(按学习先后):", [a + b for a, b in merges], "\n")


# ---------- 3. 用合并规则给新词分词 ----------
def bpe_encode(word, merges):
    syms = list(word) + ["</w>"]
    for a, b in merges:
        out, i = [], 0
        while i < len(syms):
            if i < len(syms) - 1 and syms[i] == a and syms[i + 1] == b:
                out.append(a + b)
                i += 2
            else:
                out.append(syms[i])
                i += 1
        syms = out
    return syms


print("【3】给新文本分词(用上面学到的规则)")
for w in ["low", "lowest", "newer", "sand"]:
    print(f"  {w:8s} -> {bpe_encode(w, merges)}")

print("\n观察:'low' 被整体保留;'lowest' 复用了 'low' 与学到的 'est</w>';")
print("而 'newer'/'sand' 训练里没见过,会退化成更小的子词甚至单字符。")
print("结论:Token 不是'一个字',而是分词器按词频切出的、可复用的子词单位。")
