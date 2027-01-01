"""Single-request greedy inference for Hugging Face causal language models.

Install with: pip install torch "transformers>=4.51,<5"
Run with: python inference.py MODEL "The cat jumped" --max-new-tokens 16
"""

import argparse
import math

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer


def project_qkv(x, wq, wk, wv):
    return x @ wq, x @ wk, x @ wv


# snippet: attention
def attention(q, k, v, previous=None):
    # q and k already include any positional rotation used by the model.
    if previous is not None:
        past_k, past_v = previous
        k = torch.cat((past_k, k), dim=-2)
        v = torch.cat((past_v, v), dim=-2)

    scores = (q @ k.transpose(-2, -1)) / math.sqrt(q.size(-1))
    key_positions = torch.arange(k.size(-2), device=q.device)
    start = k.size(-2) - q.size(-2)
    query_positions = key_positions[start:]
    allowed = key_positions <= query_positions[:, None]
    weights = scores.masked_fill(~allowed, -torch.inf).softmax(dim=-1)
    return weights @ v, (k, v)
# end snippet


# snippet: forward
def forward(model, input_ids, attention_mask, cache=None, *, use_cache=False):
    return model(
        input_ids=input_ids,
        attention_mask=attention_mask,
        past_key_values=cache,
        use_cache=use_cache,
        return_dict=True,
    )
# end snippet


def stop_ids(model, tokenizer):
    eos = model.generation_config.eos_token_id
    if eos is None:
        eos = tokenizer.eos_token_id
    if eos is None:
        return set()
    return {eos} if isinstance(eos, int) else set(eos)


# snippet: uncached
@torch.inference_mode()
def generate_uncached(model, input_ids, attention_mask, limit, eos):
    for _ in range(limit):
        output = forward(model, input_ids, attention_mask)
        next_token = output.logits[:, -1].argmax(-1, keepdim=True)
        if next_token.item() in eos:
            return
        yield next_token.item()
        input_ids = torch.cat((input_ids, next_token), dim=-1)
        attention_mask = torch.cat((attention_mask, attention_mask.new_ones((1, 1))), dim=-1)
# end snippet


# snippet: cached
@torch.inference_mode()
def generate_cached(model, input_ids, attention_mask, limit, eos):
    cache = None
    for _ in range(limit):
        output = forward(model, input_ids, attention_mask, cache, use_cache=True)
        cache = output.past_key_values
        if cache is None:
            raise ValueError("This model did not return a generation cache.")
        next_token = output.logits[:, -1].argmax(-1, keepdim=True)
        if next_token.item() in eos:
            return
        yield next_token.item()
        input_ids = next_token
        attention_mask = torch.cat((attention_mask, attention_mask.new_ones((1, 1))), dim=-1)
# end snippet


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", help="Hugging Face model ID or local checkpoint")
    parser.add_argument("prompt")
    parser.add_argument("--max-new-tokens", type=int, default=32)
    parser.add_argument("--device", default="cuda" if torch.cuda.is_available() else "cpu")
    parser.add_argument("--no-cache", action="store_true")
    args = parser.parse_args()
    if args.max_new_tokens < 0:
        parser.error("--max-new-tokens must be nonnegative")

    tokenizer = AutoTokenizer.from_pretrained(args.model)
    model = AutoModelForCausalLM.from_pretrained(args.model).to(args.device).eval()
    inputs = tokenizer(args.prompt, return_tensors="pt", return_attention_mask=True).to(args.device)
    if not inputs.input_ids.numel():
        parser.error("the prompt must tokenize to at least one token")
    generate = generate_uncached if args.no_cache else generate_cached
    tokens = generate(model, inputs.input_ids, inputs.attention_mask,
                      args.max_new_tokens, stop_ids(model, tokenizer))
    print(tokenizer.decode(list(tokens), skip_special_tokens=True))


if __name__ == "__main__":
    main()
