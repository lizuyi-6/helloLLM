"""generate.py —— Mini LLM 的自回归生成(第 13–15 章)。

运行(需先跑过 train.py 生成 checkpoint):
    python mini_llm/generate.py --prompt "道可道"
    python mini_llm/generate.py --prompt "上善" --temperature 0.7 --top_k 8

原理:把 prompt 编码成词元 ID -> 模型前向得到下一个词元的分布 ->
采样一个词元 -> 拼回输入 -> 再前向 -> 循环,直到达到 max_new(第 14 章自回归)。
"""
import sys
import os
import argparse

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import torch
from model import MiniLLM


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    ap.add_argument("--ckpt", default=os.path.join(here, "mini_llm.pt"))
    ap.add_argument("--prompt", default="道可道")
    ap.add_argument("--max_new", type=int, default=80)
    ap.add_argument("--temperature", type=float, default=0.8)
    ap.add_argument("--top_k", type=int, default=10)
    ap.add_argument("--seed", type=int, default=1)
    args = ap.parse_args()

    torch.manual_seed(args.seed)
    ckpt = torch.load(args.ckpt, map_location="cpu", weights_only=False)
    c = ckpt["config"]
    model = MiniLLM(ckpt["vocab_size"], c["d_model"], c["n_heads"], c["n_layers"], c["d_ff"], c["block_size"])
    model.load_state_dict(ckpt["model"])
    model.eval()

    stoi, itos = ckpt["stoi"], ckpt["itos"]
    ids = [stoi[ch] for ch in args.prompt if ch in stoi]
    if not ids:
        ids = [0]

    with torch.no_grad():
        for _ in range(args.max_new):
            x = torch.tensor([ids[-c["block_size"]:]])
            logits, _ = model(x)
            logits = logits[0, -1] / max(args.temperature, 1e-5)   # 温度(第 15 章)
            if args.top_k > 0:                                     # Top-k
                vals, _ = torch.topk(logits, min(args.top_k, logits.size(-1)))
                logits[logits < vals[-1]] = float("-inf")
            probs = torch.softmax(logits, dim=-1)
            nxt = torch.multinomial(probs, 1).item()
            ids.append(nxt)

    print("".join(itos[i] for i in ids))


if __name__ == "__main__":
    main()
