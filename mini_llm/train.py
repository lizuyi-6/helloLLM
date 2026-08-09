"""train.py —— Mini LLM 的训练循环(第 16–19 章的完整闭环)。

运行:
    python mini_llm/train.py                  # 默认参数
    python mini_llm/train.py --steps 300      # 快速试跑

你会看到损失(loss)随训练步数下降;训练完成后把模型存到 mini_llm/mini_llm.pt。
这就是地图二:Data -> Forward -> Loss -> Backward -> Gradient -> Optimizer -> Parameters。
"""
import sys
import os
import time
import random
import argparse

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # 让 flat import 生效

import torch
from tokenizer import CharTokenizer
from model import MiniLLM
from dataset import CORPUS, CharDataset


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    ap.add_argument("--steps", type=int, default=1000)
    ap.add_argument("--batch", type=int, default=32)
    ap.add_argument("--block_size", type=int, default=64)
    ap.add_argument("--d_model", type=int, default=64)
    ap.add_argument("--n_heads", type=int, default=4)
    ap.add_argument("--n_layers", type=int, default=2)
    ap.add_argument("--d_ff", type=int, default=256)
    ap.add_argument("--lr", type=float, default=3e-4)
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--out", type=str, default=os.path.join(here, "mini_llm.pt"))
    args = ap.parse_args()

    torch.manual_seed(args.seed)
    random.seed(args.seed)

    tok = CharTokenizer(CORPUS)
    print(f"语料字符数: {len(CORPUS)}  词表大小: {tok.vocab_size}")
    ds = CharDataset(CORPUS, args.block_size, tok)

    model = MiniLLM(tok.vocab_size, args.d_model, args.n_heads, args.n_layers, args.d_ff, args.block_size)
    n_params = sum(p.numel() for p in model.parameters())
    print(f"模型参数量: {n_params:,}  结构: d_model={args.d_model} heads={args.n_heads} layers={args.n_layers}")

    opt = torch.optim.Adam(model.parameters(), lr=args.lr)
    model.train()
    t0 = time.time()
    for step in range(1, args.steps + 1):
        x, y = ds.get_batch(args.batch)
        logits, loss = model(x, y)      # 前向
        opt.zero_grad()
        loss.backward()                  # 反向
        opt.step()                       # 更新参数
        if step == 1 or step % 50 == 0:
            print(f"step {step:4d}/{args.steps}  loss={loss.item():.4f}", flush=True)

    torch.save({
        "model": model.state_dict(),
        "config": vars(args),
        "vocab_size": tok.vocab_size,
        "stoi": tok.stoi,
        "itos": tok.itos,
    }, args.out)
    print(f"训练完成,用时 {time.time() - t0:.1f}s,checkpoint 已保存到 {args.out}")


if __name__ == "__main__":
    main()
