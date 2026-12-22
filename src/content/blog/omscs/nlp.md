---
title: "NLP: Natural Language Processing"
description: "Key concepts from Georgia Tech OMSCS NLP (CS 7650): classification, language models, embeddings, transformers, applications, evaluation, and LLM reasoning and agents."
pubDate: 2026-12-22
author: "Jongmin Lee"
tags: ["NLP", "OMSCS", "CS7650", "Transformers", "LLM", "AI"]
draft: false
---

Georgia Tech OMSCS **NLP (CS 7650)** starts with counting words and ends with LLMs that call tools. In between, it goes through classification, language models, embeddings, transformers, and a long list of applications. This post captures what I studied in Fall 2026.

## Course Focus

The course has two halves. The first half builds the foundations: probability, neural networks, text classification, language models, word embeddings, and transformers. The second half uses them: information retrieval, task-oriented dialogue, summarization, machine reading, open-domain question answering, machine translation, reasoning and agents, privacy, and responsible AI.

It goes from general NLP theory up to each application, one step at a time. You learn what RNNs struggle with before attention shows up, and you learn what a language model actually does before you get to LLM agents.

I took it for graduation requirements, but also because I use LLMs a lot in my work now, and I wanted to understand them better.

## Probability and Neural Network Basics

The starting point is that NLP is about turning language into numbers. Once words are numbers, probability and machine learning apply.

**Probability.** The course reviews random variables, joint distributions, conditional probability, and Bayes' rule. A full joint distribution can answer any question about its variables, but it grows too fast to store. Independence assumptions and Bayesian networks make it manageable by writing the joint as a product of smaller conditional pieces. Variables you don't observe (hidden variables) are summed out.

The idea that carries into the rest of the course is that **a document can be seen as words emitted by a probability distribution**. If a topic or a sentiment produces certain words more often, then seeing those words is evidence for that topic or sentiment.

**Neural networks.** Supervised learning fits a function from inputs to labels. A neural network is layers of weighted sums followed by nonlinear functions. Training compares the prediction with the label through a loss, and gradient descent moves the weights in the direction that reduces the loss. Libraries like PyTorch build the computation graph and compute the gradients for you.

## Classification

Classification assigns a label to a piece of text: positive or negative, sports or politics. One idea the course kept coming back to is that classification sits under almost everything. Even text generation is classification: at every step, the model picks the next token out of the whole vocabulary.

**Features.** The simplest representation is a **bag of words**, which counts words and ignores their order. Each word count is a feature.

**Naive Bayes.** It uses Bayes' rule to flip the question. Instead of asking which words a label produces, it asks which label most likely produced these words. It assumes each word is independent given the label, so the probability of a document is a product of word probabilities:

$$
\hat{y} = \arg\max_{y} \; P(y) \prod_{i} P(w_i \mid y)
$$

Two practical rules come with it:

- Work in log space. Multiplying many small probabilities underflows, and adding logs doesn't: $\log P(y) + \sum_i \log P(w_i \mid y)$ picks the same label.
- Always use smoothing. A word that never appeared with a label in training would otherwise make the whole product zero.

**Logistic regression.** Instead of counting, it learns a weight for each feature. The weighted sum goes through a sigmoid to become a probability, $P(y = 1 \mid x) = \sigma(w \cdot x + b)$, and the weights are learned with gradient descent on cross-entropy loss. This is a neural network with a single node.

**Multinomial classification.** With more than two labels, the network has one output per label, and **softmax** turns those scores into a probability distribution:

$$
\text{softmax}(z)_i = \frac{e^{z_i}}{\sum_j e^{z_j}}
$$

Softmax takes any number of scores, pushes the largest one close to 1 and the rest close to 0, and makes them sum to 1. The predicted label is the one with the highest probability. Adding hidden layers between the input and the output gives a multilayer classifier.

## Language Models

A **language model** gives the probability of the next token given the tokens before it. A good language model captures fluency: which word sequences sound natural.

1. **N-gram models** estimate the next word from counts of short word sequences. They are simple but can't look far back.
2. **Neural language models** take the previous words (as embeddings) and output a softmax over the vocabulary.
3. **RNNs** read one token at a time and carry a hidden state forward, so in principle any earlier word can affect the next prediction. In practice, information from far back fades.
4. **LSTMs** add a cell memory and gates (forget, input, output) that decide what to keep, what to write, and what to expose. This lets the model hold information over longer spans.
5. **Seq2seq** models use an encoder to read the whole input and a decoder to write the output, which fits tasks like translation. The weak point is that the whole input gets squeezed into one vector.
6. **Attention** lets the decoder look back at every encoder state at each step and decide which ones matter for the current word.

A few training and generation details from this part:

- **Teacher forcing.** During training, the decoder gets the correct previous token as input, not its own guess, so one early mistake doesn't derail the rest of the sequence.
- **Sampling.** Generation picks the next token from the output distribution. Always taking the most likely token tends to be repetitive, so sampling adds some randomness.
- **Perplexity.** It measures how surprised the model is by real text. Lower is better.

$$
\text{PP} = \exp\left(-\frac{1}{N}\sum_{i=1}^{N} \log P(w_i \mid w_{<i})\right)
$$

A high perplexity doesn't mean the output is nonsense. It can also mean that many next words were reasonable.

## Semantics

Semantics is about what words and documents mean, and the course represents meaning with vectors.

**Document semantics.** A document can be a vector of word counts. **TF-IDF** weights each word by how often it appears in the document (term frequency) and how rare it is across all documents (inverse document frequency), so common words like "the" stop dominating. Two documents are then compared with **cosine similarity**, the angle between their vectors:

$$
\cos(\mathbf{a}, \mathbf{b}) = \frac{\mathbf{a} \cdot \mathbf{b}}{\lVert \mathbf{a} \rVert \, \lVert \mathbf{b} \rVert}
$$

Because it only looks at the angle, a long document and a short one about the same topic can still come out similar.

**Word embeddings** come from the idea that a word is known by the company it keeps. Words that appear in similar contexts should have similar meanings. **word2vec** learns this with a small network:

- **CBOW** predicts a word from its neighbors.
- **Skip-gram** predicts the neighbors from a word.

The prediction task itself is not the goal. The goal is the embedding table you get at the end, where similar words end up close to each other and some relationships show up as directions (the classic analogy examples).

These methods have clear limits. Bag of words throws away word order. word2vec gives each word a single vector, so "bank" as in a river and "bank" as in money have to share one. Transformers fix both.

## Transformers

**Transformers** drop the recurrence and use self-attention everywhere. They combine three ideas from earlier: seq2seq (encoder and decoder), attention, and running many inputs in parallel.

**Self-attention.** Each token is turned into three vectors through learned linear layers: a query (Q), a key (K), and a value (V). A token's query is compared with every token's key, the scores go through softmax, and the result is a weighted mix of the values:

$$
\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V
$$

It works like a soft lookup. Each token pulls in information from the tokens most relevant to it, so the vector for "bank" can come out different in a sentence about rivers and in a sentence about money.

The other pieces:

- **Positional encoding.** Self-attention by itself doesn't know word order, so position information is added to the input embeddings.
- **Multi-head attention.** Several attention heads run in parallel, each free to look for a different kind of relationship.
- **Residual connections, normalization, and feed-forward layers** sit around each attention block, and the blocks are stacked.
- **Masked self-attention** in the decoder blocks each position from seeing future tokens, so the model can be trained to predict the next one.
- **Cross-attention** connects the two halves. The decoder's queries look at the encoder's keys and values.

From there, the course covers the model families I kept seeing in the later modules:

| Model | Architecture        | Pre-training           | Good at                                                          |
| ----- | ------------------- | ---------------------- | ---------------------------------------------------------------- |
| BERT  | Encoder only        | Predict masked tokens  | Understanding: classification, ranking, extractive summarization |
| GPT   | Decoder only        | Predict the next token | Generation                                                       |
| BART  | Encoder and decoder | Rebuild corrupted text | Tasks that read and then write, like summarization               |

BERT adds a special [CLS] token at the start, and its final vector is used as a summary of the whole input for classification.

**From pre-training to an assistant.** A pre-trained model only continues text. Three steps turn it into something useful:

- **Fine-tuning** keeps training on a smaller, task-specific dataset.
- **Instruction tuning** fine-tunes on pairs of instructions and good responses, so the model learns to follow requests.
- **Reinforcement learning from human feedback (RLHF)** first trains a classifier on human preferences between responses, then uses that classifier as a reward to train the language model with reinforcement learning. Some approaches replace the human judge with an LLM that follows a written set of principles.

Transformers and attention felt like the most important part of the course to me. Looking back, this is where the course moves from understanding single words to understanding context.

## Information Retrieval

Retrieval finds documents that satisfy a user's information need, given a query.

**Boolean retrieval.** The simplest version matches query terms with AND, OR, and NOT. A term-document incidence matrix (terms as rows, documents as columns, 0 or 1) is too large and sparse, so the core data structure is the **inverted index**: for each term, the list of documents that contain it. Text is normalized before indexing (lowercasing, removing punctuation, stemming or lemmatization, sometimes removing stop words). A **positional index** also stores where each term appears, which supports phrase queries at the cost of a bigger index.

**Ranked retrieval.** Boolean search says only yes or no. Ranking orders documents by relevance:

- **Jaccard similarity** is a starting point, but it ignores how often a term appears and how rare it is, and it doesn't handle document length well.
- **TF-IDF** fixes the first two:

$$
\text{score}(q, d) = \sum_{t \in q \cap d} \left(1 + \log \text{tf}_{t,d}\right) \times \log_{10} \frac{N}{\text{df}_t}
$$

- **Probabilistic retrieval** gives ranking a probabilistic justification. The Binary Independence Model is the simplest version. **BM25** extends it with term frequency saturation (the tenth occurrence of a word adds less than the second) and document length normalization.

**Evaluation.** Precision is the share of retrieved documents that are relevant. Recall is the share of relevant documents that were retrieved:

$$
\text{Precision} = \frac{\lvert \text{relevant} \cap \text{retrieved} \rvert}{\lvert \text{retrieved} \rvert}
\qquad
\text{Recall} = \frac{\lvert \text{relevant} \cap \text{retrieved} \rvert}{\lvert \text{relevant} \rvert}
$$

Ranking metrics also care about position: precision at k, MAP, MRR (how high the first correct result is), and NDCG (graded relevance with a discount for lower positions). Benchmarks with human relevance labels are used to compare systems, and online A/B testing measures real user behavior.

**Neural retrieval.** Retrieval can be treated as learning a function that scores a query and a document. In practice it's a pipeline:

1. A fast first stage (BM25 or embeddings) narrows millions of documents to a few candidates.
2. A stronger model reranks the candidates. A BERT cross-encoder reads the query and each document together, which is accurate but costs one model call per candidate.

**Embedding-based retrieval** encodes queries and documents into dense vectors and compares them by similarity. A bi-encoder like DPR encodes documents ahead of time, so at query time only the query needs encoding. Training uses negative examples (in-batch negatives and hard negatives, documents that look relevant but aren't) to teach the model what doesn't match. Sparse and dense retrieval can also be combined.

## Task-Oriented Dialogue

A task-oriented dialogue system completes a goal the user states in natural language, like booking a flight. The task is the point, not the conversation. It's hard because the system has to track the history, estimate what the user wants (the **belief state**), resolve references like "it" or "there", and collect every piece of information the task needs.

Dialogue has three properties: turn taking, **speech acts** (each utterance is an action: asserting, requesting, agreeing, greeting), and **grounding** (both sides acknowledge what has been understood).

The classic system is a pipeline:

| Component                      | What it does                                          |
| ------------------------------ | ----------------------------------------------------- |
| Automatic speech recognition   | Speech to text                                        |
| Natural language understanding | Predicts the intent and fills slots                   |
| Dialogue manager               | Tracks the dialogue state and decides the next action |
| Domain reasoner                | Fetches data from a domain knowledge base             |
| Natural language generation    | Builds the response                                   |
| Text-to-speech                 | Turns the response back into speech                   |

The terms: a **domain** is the area (flights, restaurants), an **intent** is a type of request in that domain (book a flight), and a **slot** is a piece of information the task needs (departure city, time). **Dialogue state tracking** updates the slots turn by turn, either by keeping the latest value or by keeping a probability distribution over values. The **policy** picks the next action, either with handcrafted rules or learned with reinforcement learning. End-to-end neural systems replace the pipeline with networks trained together.

The system also needs **error recovery**. A misunderstanding is when the system interprets the input wrongly. A non-understanding is when it can't interpret it at all. Recovery strategies include explicit confirmation ("Did you say...?"), offering a choice between two options, asking the user to rephrase, and finally restarting or ending the task.

The part that surprised me was **automatic speech recognition (ASR)**. The audio is split into segments, turned into acoustic features, mapped to phonemes, and then to words. When there are several candidate words, the language model helps pick the sequence that makes the most sense. Choosing between candidate words from speech turns out to be a language modeling problem. It also made something clear about the pipeline: speech has to become text first, and everything after that works on text.

## Summarization

A good summary is **faithful** (the facts stay unchanged), **relevant** (it keeps the most important parts), and **coherent** (it reads smoothly).

|          | Extractive                        | Abstractive         |
| -------- | --------------------------------- | ------------------- |
| How      | Picks sentences from the original | Writes new text     |
| Strength | Faithful by construction          | Coherent and fluent |
| Weakness | Can be redundant or choppy        | Can be unfaithful   |

For documents longer than a model's input limit, the two can be combined: extract the relevant parts first, then summarize them abstractively.

The models in this part:

- **Seq2seq summarization** reads the document with an encoder and writes the summary with a decoder.
- **Pointer-generator networks** add a copy mechanism. At each step, the model can copy a word from the source (using the attention distribution) or generate one from the vocabulary.
- **BertSum** treats extractive summarization as sentence classification. It inserts a [CLS] token before each sentence, scores each one, and picks the top sentences.
- **Pre-trained generative models** like GPT-2 and BART are fine-tuned on document and summary pairs or prompted to summarize. PEGASUS is pre-trained specifically for summarization.

**Hallucination** in summarization means being unfaithful to the source. Either the summary changes facts from the original, or it adds facts from the model's own knowledge that were never in the document.

## Machine Reading

Machine reading extracts facts from unstructured text and puts them into a structured knowledge base.

**Information extraction** pulls out entities and the relations between them:

- **Closed IE** extracts a fixed set of relation types, at first with hand-written rules, then with supervised classifiers (one binary classifier per relation, or one multinomial classifier). The problem is labeling: humans have to label every example, and new relations keep appearing.
- **Distant supervision** creates labels automatically from an existing knowledge base. If two entities are related in the knowledge base, sentences that mention both are treated as positive examples.
- **Open IE** extracts (subject, relation, object) triples without a fixed list of relations, relying on the syntax of the sentence.

**Syntax** is how words are arranged into well-formed sentences, and two tools from this part analyze it:

- **Part-of-speech tagging** assigns a tag (noun, verb, and so on) to each word. It's modeled as a dynamic Bayesian network where tags emit words and each tag depends on the previous tag. Dynamic programming finds the most likely tag sequence without trying every possible one.
- **Dependency parsing** builds a graph of which words depend on which. Shift-reduce parsing builds this graph bottom up.

**Frames and events.** An event is a change in the state of the world. A frame groups related concepts that only make sense together (buying involves a buyer, a seller, goods, and money). FrameNet and VerbNet are manually built resources of frames. Frames help answer questions about change because they supply knowledge that isn't written in the sentence itself.

## Open-Domain Question Answering

Open-domain QA answers questions in natural language using a large collection of documents. The classic QA pipeline had many stages: question analysis, candidate generation, filtering, scoring, and ranking. The modern approach is the **retriever-reader**:

1. The **retriever** finds documents related to the question.
2. The **reader** reads them and extracts the answer span.

On the training side, a reader can be trained on several passages per question at once, a passage reranker can keep only passages likely to contain the answer, and the retriever and reader can be trained jointly.

Retrieval moved from **sparse representations** (which words are present) to **dense representations** (short real-valued vectors), with models like ORQA, REALM, RAG, and DPR. Dense vectors match by meaning instead of exact words, and maximum inner product search keeps lookup fast.

**Multi-hop questions** need evidence from several documents in sequence, where the first document tells you what to look for next. Whether a question is multi-hop depends on the corpus, not on the question alone. Multi-hop dense retrieval handles this by adding the retrieved passage to the query and retrieving again. Retrieval matters most for multi-hop questions. For simpler questions, models without retrieval already do reasonably well.

## Machine Translation

Translation is hard for many reasons: one word can map to several words or none, word order differs between languages (subject-verb-object vs subject-object-verb), some languages mark gender or drop pronouns, and one word can have several senses.

**Statistical translation** uses Bayes' rule to split the problem in two:

$$
P(\text{target} \mid \text{source}) \propto P(\text{source} \mid \text{target}) \, P(\text{target})
$$

The first term rewards faithful translations, and the second, a language model over the target language, rewards fluent ones. Both are learned from **parallel corpora**, texts with the same meaning in different languages, like parliamentary records of multilingual countries.

**Translation as transfer.** The Vauquois triangle arranges approaches by how deep the analysis goes: direct transfer (word for word), phrase transfer, syntactic transfer, and semantic transfer. Direct transfer breaks on word order. Phrase transfer works better: phrase pairs are found through word alignment in a parallel corpus, and **beam search** stitches them together, keeping only the k best partial translations at each step.

**Neural translation** started with LSTM seq2seq models. Because translating one word may need context from both sides, bidirectional LSTMs read the source in both directions. The transformer was first designed for translation, since it reads the whole source and every position can look forward and backward. Multilingual transformers trained on parallel data handle many language pairs in one model, though low-resource languages are still hard. GPT-style models translate common languages reasonably well from their training data and a prompt, but not as well as systems built for translation, and not well for less common languages.

Translation is evaluated by fidelity and acceptability, with human evaluation and **BLEU**. BLEU takes the geometric mean of 1-gram to 4-gram precision against reference translations and multiplies it by a brevity penalty:

$$
\text{BLEU} = \text{BP} \cdot \exp\left(\frac{1}{4} \sum_{n=1}^{4} \log p_n\right),
\qquad
\text{BP} =
\begin{cases}
1 & \text{if } c > r \\
e^{1 - r/c} & \text{if } c \le r
\end{cases}
$$

Here $p_n$ is the n-gram precision, $c$ is the length of the output, and $r$ is the length of the reference. Precision alone would reward a very short output that only contains safe words, and the penalty is what stops that.

## Evaluation

Every application came with its own way of measuring quality, and each metric was built for a specific purpose.

| What you evaluate                   | Examples from the course                  | What it checks                                                |
| ----------------------------------- | ----------------------------------------- | ------------------------------------------------------------- |
| Retrieval                           | Precision, recall, MRR, NDCG              | Are relevant documents found, and are they near the top?      |
| Information extraction and dialogue | Slot accuracy, F1, task success           | Did the system pull out the right values and finish the task? |
| Generated text against a reference  | ROUGE for summaries, BLEU for translation | How much the output overlaps with a reference text            |
| Generated text with a model         | BERTScore, BARTScore                      | Similarity in meaning, not exact words                        |
| People                              | Human evaluation                          | Faithfulness and relevance that automatic metrics miss        |

Overlap metrics like ROUGE mostly look at word overlap. A summary can be factually wrong and still score well if it uses the right words. That is why human evaluation still has a place, even with all the automatic metrics.

It was useful to see how many evaluation methods exist and how each one fits a different goal: evaluating extraction, evaluating answers, and evaluating with people.

## Reasoning and Agents

**Chain-of-thought.** Language models generate one token at a time and feed each token back in. A token choice early on can lock the model into one path. Asking the model to "think step by step" improves its results on problems that need several steps. The course gives three ways to explain why:

- **Prompt elaboration.** The chain writes out the breakdown of the task that the prompt didn't specify.
- **Connecting islands of competence.** A model's skills live in different groups of parameters, and the intermediate tokens help it move from one skill to another.
- **Circuit construction.** The intermediate tokens create more chances for useful computation in later steps.

Newer reasoning models are trained with reinforcement learning to produce these chains on their own, without the prompt trick.

**Reasoning as search.** The course frames reasoning as exploring the consequences of actions in a state space (an initial state, a goal state, and actions between them):

- **A\* search** expands the most promising states first using cost so far plus a heuristic, and can backtrack. It finds the optimal path but is expensive.
- **Reinforcement learning** learns a policy that maps states to actions by trial and error. LLM post-training is a case of this: the model is the policy and tokens are the actions.
- LLMs have weaker versions of search: **stochastic retries** (run the same prompt several times and test the results), **in-chain backtracking** (the chain stops and reconsiders an earlier step), and **sub-agents** (spawn separate runs for sub-problems).

**Agents.** An agent senses its environment, acts on it, and has an objective. An LLM by itself only produces text, so it changes the world only through the user. **Tools** are what let it act. The tool specification goes into the prompt, the model writes a structured tool call, and the harness around the model parses that call and runs the actual program. Some tools only read (web search, sensors), and some change things (editing files, running commands, updating a database). A tool can even start a sub-agent that works on part of the problem.

The course also points out why code generation works so well: there is a lot of code to learn from, and when a model makes something up in code, the code fails or the tests fail, so the mistake is easy to check and fix.

The other thing I took from this module is how much a simple prompt setup can improve the quality of an answer, without changing the model at all.

## Privacy

The privacy question is about training data: a model shouldn't memorize individual records from it. A common belief is that a model that generalizes and doesn't overfit can't leak private data. The course shows this is wrong. LLMs can reproduce training sentences word for word, including contact information, even without a large gap between training and test loss. Overfitting is about average loss, and memorization is about the worst case.

Anonymization (dropping sensitive columns, bucketing values, k-anonymity) makes assumptions about the attacker and gives no formal guarantee.

**Differential privacy** gives a formal guarantee. A randomized mechanism $M$ is differentially private if, for any two datasets $D_1$ and $D_2$ that differ in one record, and any output $x$:

$$
\Pr[M(D_1) = x] \le e^{\varepsilon} \Pr[M(D_2) = x]
$$

In words, the output barely changes whether or not any one person is in the data. The privacy comes from the mechanism, not the dataset, and the amount of noise depends on how much one record can change the result (the sensitivity).

**DP-SGD** applies this to training. A single example's gradient can be arbitrarily large, so the sensitivity is unbounded. DP-SGD fixes that by computing per-example gradients, **clipping** each one to a maximum norm, **aggregating** them, and **adding noise** before updating the weights:

$$
\tilde{g} = \frac{1}{B} \left( \sum_{i=1}^{B} \text{clip}(g_i, C) + \mathcal{N}(0, \sigma^2 C^2 I) \right),
\qquad
\text{clip}(g, C) = g \cdot \min\left(1, \frac{C}{\lVert g \rVert}\right)
$$

Clipping means one example can add at most $C$ to the sum, and that bound is what lets the noise be sized correctly. The trade-offs in practice:

- More noise and more clipping give more privacy and worse performance.
- More epochs use up more privacy.
- Per-example gradients cost a lot of memory.
- Batch normalization mixes information across examples in a batch, so it leaks privacy. Layer or group normalization is used instead.

## Responsible AI

The last module covers the harms that come with language technology:

- **Cognitive harms.** Many LLMs learn to be agreeable, and RLHF can reinforce that. An agreeable chatbot can reinforce harmful thoughts in a vulnerable user.
- **Factual errors and misinformation.** Models can produce plausible but wrong text, and people can use them to produce misinformation at scale.
- **Prejudicial bias.** Bias that's common in human writing ends up in the training data, and models pick it up and repeat it. Toxic language can be amplified the same way.
- **Privacy.** Memorized information can surface in outputs, and information removed from the internet can stay in a model trained on it.
- **Worker displacement.** If NLP makes knowledge workers more productive, the same work needs fewer people.

The module ends on the upside: the question to ask is whether the systems we build improve people's lives, and some applications may need regulation.

**Hallucination** comes up here again. A language model generates likely next tokens. Nothing requires those tokens to match facts in the real world. Two points from this stayed with me:

- The model doesn't always pick the most likely token. The sampler can choose a lower-probability token, and that token becomes part of the answer.
- The knowledge the model absorbed during training can be used in place of the source it was given. This is the same pattern as the summarization case, where facts appear in the summary that were never in the original document.

Adding retrieval helps, but it doesn't remove the problem completely.

## Course Takeaways

- Evaluation needs to be designed carefully. Even when an LLM is part of the system, the parts that can be checked should be checked.
- I want to actually try the concepts from this course that help my own work, not just keep them in my notes.
- The models I use today are already far ahead of what the course material covers, and they keep improving while I write this. Honestly, that is a little scary.

I'd recommend this course to developers who already use LLMs and want to go through how they work, from the basics, at least once.

---

**Further Reading:**

- Jacob Eisenstein, _Natural Language Processing_ (the course textbook, free online)
