"""dataset.py —— 训练语料与字符级数据集。

语料采用公有领域的《道德经》(约 2500 年前),它结构整齐、重复模式多,
很适合用一个小模型在 CPU 上展示"预测下一个字符 -> 学到语言结构"。

数据集做的事:从语料里随机切出长度为 block_size 的片段,
输入 = 前 block_size 个字符,目标 = 后移一位的同样长度(预测下一个字符)。
"""
import random

# 《道德经》节选(公有领域)
CORPUS = """道可道,非常道。名可名,非常名。无名天地之始,有名万物之母。
故常无欲,以观其妙;常有欲,以观其徼。此两者同出而异名,同谓之玄。玄之又玄,众妙之门。
天下皆知美之为美,斯恶已;皆知善之为善,斯不善已。
故有无相生,难易相成,长短相较,高下相倾,音声相和,前后相随。
是以圣人处无为之事,行不言之教,万物作焉而不辞,生而不有,为而不恃,功成而弗居。
夫唯弗居,是以不去。
不尚贤,使民不争;不贵难得之货,使民不为盗;不见可欲,使民心不乱。
是以圣人之治,虚其心,实其腹;弱其志,强其骨。常使民无知无欲,使夫智者不敢为也。为无为,则无不治。
道冲,而用之或不盈。渊兮似万物之宗。挫其锐,解其纷,和其光,同其尘。湛兮似或存。吾不知谁之子,象帝之先。
上善若水。水善利万物而不争,处众人之所恶,故几于道。居善地,心善渊,与善仁,言善信,政善治,事善能,动善时。夫唯不争,故无尤。
道生一,一生二,二生三,三生万物。万物负阴而抱阳,冲气以为和。
天下之至柔,驰骋天下之至坚。无有入无间,吾是以知无为之有益。
不言之教,无为之益,天下希及之。
致虚极,守静笃。万物并作,吾以观复。夫物芸芸,各复归其根。归根曰静,静曰复命。
知人者智,自知者明。胜人者有力,自胜者强。知足者富,强行者有志。
信言不美,美言不信。善者不辩,辩者不善。知者不博,博者不知。
圣人不积,既以为人己愈有,既以与人己愈多。天之道,利而不害;圣人之道,为而不争。"""


class CharDataset:
    def __init__(self, text, block_size, tokenizer):
        self.data = tokenizer.encode(text)
        self.block_size = block_size
        random.seed(0)

    def __len__(self):
        return max(1, len(self.data) - self.block_size)

    def get_batch(self, batch_size):
        xs, ys = [], []
        for _ in range(batch_size):
            i = random.randint(0, len(self.data) - self.block_size - 1)
            chunk = self.data[i:i + self.block_size + 1]
            xs.append(chunk[:-1])      # 输入:第 0..T-1 个字符
            ys.append(chunk[1:])       # 目标:第 1..T 个字符(整体后移一位)
        return torch.tensor(xs), torch.tensor(ys)


import torch  # tensor 需要
