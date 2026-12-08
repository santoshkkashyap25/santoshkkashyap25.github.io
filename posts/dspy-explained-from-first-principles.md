# DSPy Explained from First Principles: Stop Hand-Tuning Prompts

Imagine spending three days perfecting a 400-word system prompt.

You tweak the wording, add two formatting reminders in ALL CAPS, paste in three hand-picked examples, and finally hit reliable outputs on Model A. Then your team switches to a faster, cheaper model—like `gemini-3.5-flash`—to cut latency.

Overnight, your JSON breaks, edge cases flip, and half your carefully worded rules stop working.

For years, building with LLMs has followed one fragile loop:

> **Write a prompt string → Eyeball a few outputs → Tweak adjectives → Repeat**

**DSPy replaces that loop.**

> **The Core Thesis:** Hand-written prompts tangle task logic, output formatting, and model-specific phrasing into one brittle string. DSPy separates what your program should do from how the model is prompted—and compiles the prompt from data and a metric.

Let's build the entire concept from the ground up, starting with a minimal example and layering on how DSPy works under the hood in **DSPy 3.5**.

---

## 1. Why Prompt Strings Break in Production

When you write a raw prompt manually—or call a model directly through an API client like LiteLLM—you cram three completely different concerns into one string:

1. **Task intent:** What inputs go in and what answer comes out.
2. **Formatting rules:** How the output should be structured so your downstream Python code can parse it.
3. **Model-specific nudges:** Phrasing tricks that happened to work on one model version.

Look at a typical direct API call using `litellm`:

```python
import litellm

response = litellm.completion(
    model="gemini/gemini-3.5-flash",
    messages=[{"role": "user", "content": "What is 12 + 9? Return only the number."}],
)

print(response.choices[0].message.content)
```

This works fine for a one-off question. But notice what happens if your Python code expects a bare number like `"21"`, and the next model version replies `"The sum of 12 and 9 is 21."` You go back to editing prose, adding `"Return ONLY the number"`, and hoping the next model update still obeys it.

To fix that fragility, you need the same abstraction software engineering figured out decades ago: **separate the interface from the implementation.**

---

## 2. Step One: Separate *What* from *How* (`Signature` & `Module`)

In DSPy, you stop writing prompt templates first. Instead, you configure your language model once and declare the input-output contract of each step.

```python
import dspy

lm = dspy.LM("gemini/gemini-3.5-flash")
dspy.configure(lm=lm)
```

*(Side note for DSPy 3.5: LiteLLM is now an optional extra (`pip install "dspy[litellm]"`)—DSPy bundles its own lightweight `lm15` engine while keeping the same `dspy.LM("provider/model")` interface.)*

Next, instead of writing `"You are a helpful math assistant..."`, you write a **Signature**:

```text
"question -> answer"
```

When you need stricter types (like guaranteeing an integer or enum instead of free-form text), you can declare the Signature as a Python class:

```python
class MathSignature(dspy.Signature):
    question: str = dspy.InputField()
    answer: int = dspy.OutputField()
```

Either way, a Signature only declares **what** goes in (`question`) and **what** must come out (`answer`). You then wrap that signature inside a **Module** (`dspy.Module`), which works much like a PyTorch `nn.Module`:

```python
class MathQA(dspy.Module):
    def __init__(self):
        super().__init__()
        self.solve = dspy.ChainOfThought("question -> answer")

    def forward(self, question):
        return self.solve(question=question)


program = MathQA()
result = program(question="What is 12 + 9?")
print(result.answer)
```

Behind the scenes, `dspy.ChainOfThought("question -> answer")` does two important things automatically:

1. **Injects a reasoning step:** Before generating `answer`, DSPy instructs the model to produce intermediate `reasoning`.
2. **Formats & parses via an Adapter:** DSPy uses an internal adapter (defaulting to `XMLAdapter` in DSPy 3.5) to turn your signature into structured instructions and cleanly parse `result.reasoning` and `result.answer` back into Python fields.

You never wrote `"Let's think step by step"` or a regex parser. You declared the contract, and DSPy handled the scaffolding.

---

## 3. Step Two: Replace "Vibes" with an Objective (`Example` & `metric`)

Declaring clean modules is only half the story. If you still evaluate your program by eyeballing five outputs in a notebook, you haven't escaped guesswork.

DSPy asks you to write down two things as code: **a small dataset** and **a scoring function**.

```python
trainset = [
    dspy.Example(question="What is 2 + 2?", answer="4").with_inputs("question"),
    dspy.Example(question="What is 10 + 5?", answer="15").with_inputs("question"),
    dspy.Example(question="What is 7 + 8?", answer="15").with_inputs("question"),
    dspy.Example(question="What is 20 + 3?", answer="23").with_inputs("question"),
]
```

Notice `.with_inputs("question")`. That single call tells DSPy: `question` is what gets passed into `forward()`, and everything else (`answer`) is the expected ground truth used during evaluation.

Now define a metric function that grades any prediction against the ground truth:

```python
def math_metric(example, prediction, trace=None):
    return str(prediction.answer).strip() == str(example.answer).strip()
```

Look closely at the third parameter, `trace=None`:

- During normal evaluation, `trace` is `None`, and the metric simply checks whether the final predicted `answer` matches `example.answer`.
- During optimization, DSPy passes the full execution trace (every intermediate module call and reasoning step) so stricter metrics can inspect intermediate steps as well.

Once you have a program, examples, and a metric, prompt improvement stops being an art project—it becomes a **compilation step**.

---

## 4. Step Three: Compile the Program (`BootstrapFewShot`)

Now comes the part people often misunderstand. Let's run DSPy's classic starter optimizer, `BootstrapFewShot`:

```python
from dspy.teleprompt import BootstrapFewShot

optimizer = BootstrapFewShot(metric=math_metric)
optimized_program = optimizer.compile(program, trainset=trainset)

result = optimized_program(question="What is 100 + 25?")
print(result.answer)
```

What did `optimizer.compile(...)` actually do?

> **What Compilation Is Not:** Compiling with `BootstrapFewShot` does **not** retrain or modify Gemini's neural weights. The underlying model stays frozen. What changes is your DSPy program—specifically the instructions and demonstrations fed to the model at runtime.

Step by step, `BootstrapFewShot` runs a simple, concrete loop:

1. **Run your program on `trainset`:** It passes `"What is 2 + 2?"`, `"What is 10 + 5?"`, and the other training questions through `MathQA`.
2. **Capture full execution traces:** For each input, it records not just the final `answer`, but also the intermediate `reasoning` generated by `ChainOfThought`.
3. **Filter with `math_metric`:** Any trace where `prediction.answer` fails the metric is discarded. Winning traces are kept.
4. **Assemble few-shot demonstrations:** Those verified `(question -> reasoning -> answer)` traces are compiled directly into `optimized_program`.

```mermaid
flowchart TD
    A[Training Examples] --> B[Unoptimized MathQA Program]
    B --> C[Generate Reasoning and Answer Traces]
    C --> D[Evaluate with math_metric]
    D -->|Pass| E[Keep Winning Trace as Demo]
    D -->|Fail| F[Discard Trace]
    E --> G[Compiled optimized_program]
    G --> H[New Input: What is 100 + 25]
    H --> I[Predicted Answer: 125]
```

---

## 5. Seeing Under the Hood (`dspy.inspect_history()`)

If you want DSPy to feel concrete rather than magical, run one line right after calling your program:

```python
dspy.inspect_history(n=1)
```

That prints the **exact prompt** sent to Gemini and the raw response that came back. Compare what changed conceptually before vs. after compilation:

```text
BEFORE COMPILATION (Zero-Shot):
  System / Adapter instructions for: question -> reasoning, answer
  User: What is 100 + 25?

AFTER COMPILATION (Bootstrapped Few-Shot):
  System / Adapter instructions for: question -> reasoning, answer
  Demo 1: question="What is 2 + 2?"   -> reasoning="2 + 2 equals 4."   -> answer="4"
  Demo 2: question="What is 10 + 5?"  -> reasoning="10 + 5 equals 15." -> answer="15"
  Demo 3: question="What is 7 + 8?"   -> reasoning="7 + 8 equals 15."  -> answer="15"
  User: What is 100 + 25?
```

Even on a simple math task, notice what those bootstrapped demos enforce: **output contract alignment**. If an unoptimized model tends to return `"The answer is 125."` (which fails strict equality `== "125"`), the compiled demonstrations show the model—with concrete examples generated in its own voice—to output `"125"` cleanly.

Once compilation succeeds, you don't re-run the optimizer on every user request. You save the compiled artifact once and load it in production:

```python
# Compile offline once and save the tuned prompts/demos
optimized_program.save("math_qa.json")

# Load directly in production inference
prod_program = MathQA()
prod_program.load("math_qa.json")
```

---

## 6. Beyond `BootstrapFewShot`: The Modern Optimizer Ladder

`BootstrapFewShot` is the cleanest starting point for learning DSPy because it only does one thing: **select winning few-shot demonstrations.**

In real systems built with **DSPy 3.5**, you have a full ladder of optimizers depending on how much prompt failure you need to fix:

| Optimizer | What It Tunes | How It Improves the Program | Best For |
| :--- | :--- | :--- | :--- |
| `BootstrapFewShot` | Few-shot demos | Runs your program and keeps traces that pass `metric` | Fast baselines & strict output formatting |
| `MIPROv2` | Instructions + demos | Generates data-aware candidate instructions and searches combinations jointly | Multi-step RAG and classification pipelines |
| `SIMBA` | Instructions / demos | Processes mini-batches iteratively, climbing toward higher-scoring candidates | Iterative tuning when full-dataset sweeps are costly |
| `dspy.GEPA` | Reflective instructions | Reads textual feedback from your metric explaining why an output failed and rewrites instructions | Complex reasoning, strict rules, and low-data domains |

That last one—**`dspy.GEPA`** (graduated from experimental into core DSPy in v3.5)—highlights where prompt optimization has evolved. Instead of returning only `True`/`False`, your metric returns `dspy.Prediction(score=..., feedback=...)` explaining *why* a prediction missed:

```python
def metric_with_feedback(gold, pred, trace=None, pred_name=None, pred_trace=None):
    predicted = str(pred.answer).strip()
    expected = str(gold.answer).strip()
    if predicted == expected:
        return dspy.Prediction(score=1.0, feedback="Exact match.")
    return dspy.Prediction(
        score=0.0,
        feedback=f"Expected bare value '{expected}', got '{predicted}'. Omit extra prose.",
    )
```

Instead of guessing random prompt rewrites, a reflective optimizer reads your failure diagnostics and patches the prompt instruction the same way an engineer fixes a failing test case.

---

## 7. An Honest Caveat: When to Use DSPy (and When to Skip It)

A fair question after reading the `MathQA` example: *Gemini already knows `100 + 25 = 125`, so why add a framework?*

You shouldn't—for `100 + 25`. Toy arithmetic shows the **syntax** cleanly, not the **payoff**.

DSPy earns its keep when your system grows past a single question:

1. **Multi-stage pipelines:** Retrieve passages → filter contradictions → extract structured citations → verify against rules. Hand-tuning prompt 1 breaks prompt 3; DSPy compiles the whole pipeline together against an end-to-end metric.
2. **Model portability:** When you swap from a frontier reasoning model to a smaller, cheaper, or local model, you re-run `optimizer.compile(...)` instead of rewriting four prompt templates by hand.
3. **Measurable contracts:** Anywhere you have 20–100 labeled examples and a deterministic check (format validity, groundedness, or recall).

Conversely, if you are writing a one-off brainstorming assistant or creative copy where there is no clear `metric`, a clean raw API call is simpler and faster to maintain.

---

## Key Takeaways

- **Signatures replace string templates:** Declare `question -> answer`, not brittle prose formatting hacks.
- **Metrics replace guesswork:** Turn `"looks good to me"` into a testable Python function.
- **Compilation optimizes prompts, not weights:** `BootstrapFewShot` discovers winning reasoning traces from your own program; `MIPROv2` and `dspy.GEPA` extend that to full instruction search and reflective error correction.
- **Always inspect what compiled:** `dspy.inspect_history()` keeps the abstraction transparent so you always see the exact prompt reaching the model.

## References & Further Reading

- **Foundational Paper:** *DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines* (Khattab et al., ICLR 2024) — [arXiv:2310.03714](https://arxiv.org/abs/2310.03714)
- **Reflective Optimization (GEPA):** *GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning* (Agrawal et al., 2025) — [arXiv:2507.19457](https://arxiv.org/abs/2507.19457)
- **Official Repository:** [stanfordnlp/dspy](https://github.com/stanfordnlp/dspy)
- **Official Documentation:** [dspy.ai](https://dspy.ai/)
- **Interactive Version:** [santosh25.vercel.app/writing/dspy-explained-from-first-principles](https://santosh25.vercel.app/writing/dspy-explained-from-first-principles)
