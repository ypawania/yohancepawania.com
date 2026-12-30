### overview and prerequisites

this is the first article in a series about inference from first principles. we'll be going through all the math and tensor shapes you need to know, writing an inference forward pass from scratch, then introducing the kv cache and understanding exactly what it optimizes. before this though, you should already have a high level intuitive understanding of how transformers and attention works (highly recommend watching the [3b1b videos on transformers](https://www.3blue1brown.com/lessons/gpt/) and [attention](https://www.3blue1brown.com/lessons/attention/) if this is new to you).

{{overview}}

### tokenize and embed

the model needs a way to turn a sentence into numbers. first the tokenizer splits it into pieces called tokens. a token might be a word or just part of one. here we'll pretend each word is one token so we can follow the shapes without worrying about how the tokenizer splits things.

each token has an id in the vocabulary, which is the list of tokens the model knows about. in our toy vocabulary, “the cat jumped on the table” becomes [3, 7, 12, 4, 3, 15]. “the” gets the same id both times.

![Tokenization](/assets/transformer/tokenization.png)

the ids that tokenizing returns are just the indices of the vector representations of each of the tokens in the embedding table. the embedding table is learned during pretraining, and contains vector representations of all the tokens in a model's vocabulary. it has shape $V\times d_{\mathrm{model}}$, where $V$ is the vocabulary size and $d_{\mathrm{model}}$ is the number of features the model carries for each token.

![Embedding lookup](/assets/transformer/embedding-lookup.png)

to build the model's input, look up one row for each id and stack the rows in sentence order. you end up with a matrix representation of the input with shape $T\times d_{\mathrm{model}}$, where $T$ is the number of input tokens, with rows corresponding to tokens.

### find q, k, and v

right now each row starts with the embedding for that token. attention lets us update that row using information from other positions. to do that, we need a way to decide which positions to pay attention to and a way to say what information to take from them.

that's where the three projections come in. the query is what a position uses to look for relevant information. the key is what other queries compare against. the value is the vector we'll actually mix into the result. each head learns its own set of weights for making these three views of the same input.

let's give the model three heads and make each head two features wide. after normalizing the input, take the resulting matrix $X$ and multiply it by each of the head's three weight matrices.

$$
Q=XW_Q,\qquad K=XW_K,\qquad V=XW_V.
$$

the weight matrices are $6\times2$, so each result is $6\times2$ as well. all six positions are still there. we just went from six features to two for this head. the code also applies rope (fancy positional encoding algorithm so the model can account for differing word orders) to queries and keys using their token positions. the numbers in the diagrams are made up to make each step easier to follow.

![Query key and value projections](/assets/transformer/query-key-and-value-projections.png)

### make the attention matrix

say we want to see how much the query for “cat” matches the key for “the”. take the row for “cat” from $Q$ and the row for the first “the” from $K$, multiply their corresponding features, and add them up. that's one dot product and it gives us one score.

now do the same thing for every query and key pair. remember how every row represents a token position? matrix multiplication pairs a row on the left with a column on the right, so transpose $K$ to put each key vector in a column. we get $(6\times2)(2\times6)=6\times6$. entry $[i,j]$ compares the query at position $i$ with the key at position $j$. keep track of those two axes, because later we'll only need one query row.

![Attention scores before masking. Rows are query positions and columns are key positions.](/assets/transformer/attention-matrix.png)

### mask, scale, and mix the values

when we process several positions at once, each position still has to predict what comes next using only the tokens it has seen so far. for example, token 2 can attend to tokens 1 and 2, but token 3 is still in its future. we enforce that by adding a mask with $-\infty$ above the diagonal and zero everywhere else. after softmax, those future positions get zero weight.

![Causal masking](/assets/transformer/causal-masking.png)

before turning the scores into weights, we divide by $\sqrt{d_k}$, where $d_k$ is the number of features in a key. a dot product adds up one term per feature. as we add more terms, the scores tend to spread out, and softmax can put nearly all the weight on the biggest score. scaling keeps that spread more manageable. if the query and key components are independent with mean zero and variance one, the dot product has variance $d_k$, and the scaled score has variance one.

now we have the pieces for the full calculation. $M$ is the mask, $A$ is the matrix of attention weights, and $H$ is the output of the head.

$$
A=\operatorname{softmax}_{\mathrm{row}}\!\left(\frac{QK^\top}{\sqrt{d_k}}+M\right),
\qquad H=AV.
$$

(you might recall this equation from the famous attention is all you need paper from 2017. remarkably modern frontier llms use what is ultimately the same fundamental architecture)

softmax turns one row of scores into weights that add up to 1. that gives us a different set of weights for each query. for “cat”, the two visible keys get weights of about 0.33 and 0.67. take 0.33 times the first value vector and 0.67 times the second, then add them. the future positions contribute zero.

that's one output row. multiplying $A$ by $V$ does the same weighted sum for every query at once. a $6\times6$ weight matrix times a $6\times2$ value matrix gives us a $6\times2$ head output.

![From scores to head output](/assets/transformer/from-scores-to-head-output.png)

### put the heads back together

we have three $6\times2$ outputs. put them side by side and we're back to $6\times6$. the token rows stay in the same order. then multiply by one more learned matrix to mix features from the different heads. in general, the concatenated width is $h d_v$, and the output projection maps that width back to $d_{\mathrm{model}}$ so we can add it to the residual stream.

![From heads to attention output](/assets/transformer/from-heads-to-attention-output.png)

### from one block to logits

that's the attention part. add the attention output back to the input, run the normalized result through an mlp, and add that result back too. repeat the block a bunch of times with different weights. the main thing to keep in mind for the rest of this article is that the hidden state stays $T\times d_{\mathrm{model}}$. in the code, the norms are rms norms and the mlp uses relu.

![Decoder stack overview](/assets/transformer/decoder-stack-overview.png)

after the last norm, we have a row for each position. for generation we want the prediction after the end of the prompt, so take the last row. it has six features, but we need a score for each of the 20 tokens we might generate next.

that's the job of the **unembedding** matrix. it has shape $6\times20$, with one column per vocabulary token. multiply the last row by that matrix and out come 20 scores, or logits. in the code we'll pick the token with the highest logit.

![Unembedding to vocabulary logits](/assets/transformer/unembedding-to-vocabulary-logits.png)

### run the naïve forward pass

the forward pass itself is the same sequence of operations we just walked through. each block returns a new hidden state with the same shape.

```python
def forward(model, token_ids):
    x = model.embedding[token_ids]
    positions = arange(len(token_ids))
    for block in model.blocks:
        x = x + block.attention(block.attention_norm(x), positions)
        x = x + block.mlp(block.mlp_norm(x))
    return model.final_norm(x) @ model.unembedding
```

here's the generation loop in pseudocode. the model returns logits at each input position, so take the last row to pick the next token. append that token and repeat.

```python
tokens = list(tokenize(prompt))

for _ in range(max_new_tokens):
    logits = forward(model, tokens)
    next_token = choose_token(logits[-1])
    tokens.append(next_token)
```

### what happens when we run it twice?

start with our six-token sentence. the first pass makes six queries, keys, and values per head. multiplying $QK^\top$ gives us $6\times6$ scores. after masking and softmax, multiplying by $V$ gives us six output rows. the last position eventually gives us the logits we need to choose token 7.

![Generation step one](/assets/transformer/generation-step-one.png)

now append token 7. the loop sends all seven tokens through the model again, making a $7\times7$ score matrix and seven output rows. look at the first six rows in the diagram. the mask keeps them from seeing token 7, so their outputs are the same as on the first pass. the same thing happens at every layer. we did all that work again just to get the new row.

![Generation step two](/assets/transformer/generation-step-two.png)

### keep the keys and values

what if we saved the keys and values from the first pass? now we only have to project the new token. append its key and value to what we already have. multiply the new query by the transposed keys to get a $1\times7$ score row. softmax that row and multiply it by all seven value vectors to get a single output row. we can carry that new row through the rest of the model. the old keys and values are exactly the inputs these two multiplies need.

{{cache-comparison}}

each layer has its own kv cache. if we're using rope, we save the keys after rotation, and the next token uses its actual position in the sequence. here's what changes in one attention head. the same logic runs at every layer.

```python
def attention(x, weights, cache=None):
    start = 0 if cache is None else len(cache.keys)
    positions = arange(start, start + len(x))

    q = rope(x @ weights.q, positions)
    k = rope(x @ weights.k, positions)
    v = x @ weights.v

    if cache is not None:
        cache.append(k, v)
        k, v = cache.keys, cache.values

    scores = (q @ k.T) / sqrt(q.shape[-1])
    allowed = arange(len(k))[None, :] <= positions[:, None]
    probabilities = softmax(where(allowed, scores, -inf), axis=-1)
    return probabilities @ v
```

on the first pass, the input is the whole prompt and each cache is empty. on each later pass, feed in just the token you picked and keep the same caches. at length $T$, you're now computing one score row of width $T$ per head each time. you still read the old keys and values, but you no longer run the old tokens through the model again.
