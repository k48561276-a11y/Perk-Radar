# AI 教师 API 选型与实测

2026-12-21 · 仅用合成素材，未上传学生作业、照片或录音。在[福利雷达](https://k48561276-a11y.github.io/Perk-Radar/)搜索「AI 教师」。公开试用结果只代表单次请求，无准确率或可用性承诺。

| 环节 | 输入 | 实际结果 |
| --- | --- | --- |
| [BlockRun](https://blockrun.ai/free-nemotron) 对话 | 比较 3/4 和 2/3 | 用 9/12 和 8/12 正确比较。返回 nvidia/nemotron-3.5-lightning-nim |
| 同一入口识图 | 540 × 145 印刷体 PNG，题干只在图中 | google/gemma-4-26b 读出 7x + 19 = 82，解得 x = 9。两次返回的模型均与请求不同 |
| [GrexLabs](https://www.grexlabs.in/free-anonymous-api) | 分数题、图片 | auto:free 文本 HTTP 200 但等式有误，图片 HTTP 503 |
| [千问语音演示](https://huggingface.co/spaces/Qwen/Qwen3-TTS) | 方程两边同时减去十九，再除以七，得到答案九 | Vivian 生成 24 kHz WAV，约 6.22 秒。另一个 Qwen3-TTS-Demo 两次失败 |
| [NoteTakers](https://notetakers.vipresearch.ca/stt_docs.php) Whisper | 英语合成乘法句、上行普通话样本 | 7 times 8 is 56 正确。减去和除以变成「簡去」「處以」，数字正确 |

## 中国大陆学校场景

1. 先用[百炼](https://help.aliyun.com/zh/model-studio/model-pricing)北京地域或[腾讯云](https://cloud.tencent.com/document/product/1823/130053)的多模态模型做文字和图片。仅在服务端保存密钥，确认用完即停，配额不足时明确提示暂停。国内账号额度仅核对文档，未做鉴权推理。
2. 先裁掉姓名和校名，再识别题干。显示可编辑的算式，要求确认运算符。模糊或漏字时请求重拍。先给提示，分步解释，代回验算。小学场景由教师或家长引导。
3. 语音输入可试 Paraformer，输出可试[腾讯云语音合成](https://cloud.tencent.com/document/product/1073/34090)。把负号、分数和幂转成明确读法，提供文字同步和停止播放。
4. 上线前用授权脱敏样本覆盖手写、反光、多人噪声和口音。分别记录运算符误识别、错解、超时、并发限额和成本。模拟鉴权失败、额度耗尽和服务不可用，禁止自动切换到公共演示。
5. 审查商用授权、数据留存、删除和跨境处理。未满十四周岁学生个人信息涉及监护人同意和专门处理规则，见[个人信息保护法](https://www.cac.gov.cn/2021-08/20/c_1631050028355286.htm)。公开匿名服务仅用虚构样本。
