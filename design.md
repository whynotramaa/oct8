# Oct8 Universal Design Language

## Visual north star

Oct8 is a calm, highly considered design studio for serious technical thinking. Its primary environment is **Light Canvas**: warm white space, crisp typography, restrained indigo actions, tactile rounded surfaces, pastel semantic signals, and generous breathing room. The product should make complex system design more navigable, never more intimidating.

The companion **Dark Workbench** exists only for deferred admin, competition, and monitoring surfaces. It is not a conventional dark mode and must not be used simply to make a page look technical.

The signature Oct8 moment is a quiet light canvas with a dotted architecture graph, crisp white node cards, small semantic labels, deliberate connectors, and one indigo action moving the work forward.

## Core tokens

```css
:root {
  --oct8-page: #fcfcfb;
  --oct8-canvas: #f4f5f7;
  --oct8-surface: #ffffff;
  --oct8-surface-subtle: #f7f7f8;
  --oct8-ink: #121318;
  --oct8-text: #343740;
  --oct8-muted: #737780;
  --oct8-border: rgba(18, 19, 24, 0.10);
  --oct8-border-strong: rgba(18, 19, 24, 0.16);
  --oct8-indigo: #5b63ee;
  --oct8-indigo-hover: #4d55db;
  --oct8-indigo-soft: #ececff;
  --oct8-violet: #964cf3;
  --oct8-violet-soft: #f1e8ff;
  --oct8-info: #1499d6;
  --oct8-info-soft: #e5f6fd;
  --oct8-success: #238a55;
  --oct8-success-soft: #e7f8ed;
  --oct8-warning: #d98c05;
  --oct8-warning-soft: #fff7df;
  --oct8-danger: #d95247;
  --oct8-danger-soft: #fff0ee;
  --oct8-coral: #ef6a58;
  --oct8-coral-soft: #fff0ed;
  --oct8-radius-field: 12px;
  --oct8-radius-card: 16px;
  --oct8-radius-panel: 20px;
  --oct8-radius-feature: 24px;
  --oct8-radius-pill: 999px;
}
```

Use Geist Sans when it can be bundled locally; use a clean modern sans fallback otherwise. Display headings are 40–48px, page titles 28–32px, section titles 20–24px, body 15–16px, UI labels 13–14px, and metadata 12–13px. Use a 4px spacing scale: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80`.

## Surfaces and interaction

- Light pages use an off-white canvas and white cards with a 1px low-opacity border.
- Cards are rounded (16–20px), padded 20–24px, and use only shallow, broad shadow where lift is needed.
- Layered cards use a muted outer shell and a white inner card. They are especially suited to Requirements and evaluation summaries.
- Inputs are 40–44px tall with labels above, quiet default borders, and a 2–3px indigo focus ring.
- One action per surface should be visually dominant. Use near-black for ordinary primary actions and indigo for creation, sharing, and forward momentum.
- Do not use gradients, neon, heavy glass effects, or ubiquitous floating cards.

## Semantic system

Color is concentrated meaning, never decoration.

| Meaning | Main / soft color | Use |
| --- | --- | --- |
| Primary / forward | indigo / pale indigo | Create, publish, active tab |
| Processing | cyan / pale blue | Evaluation in progress |
| Healthy / saved | green / pale green | Persisted state, verified work |
| Attention | amber / pale yellow | Incomplete contract, warning |
| Risk | coral-red / pale coral | Evidence-linked failures |
| Service / active work | violet / pale lavender | Service nodes, interview state |

Chips are rounded rectangles (normally 12–16px radius) with short human labels such as `Saved`, `Needs auth`, `Critical path`, or `Queue missing`. Pair color with an icon or label; never rely on color alone.

## Architecture playground

The canvas is very pale gray or white, with a low-contrast dotted grid and generous empty space. Controls belong at the edges. A small green save chip sits at the upper-left, and the principal action (for example, Publish or Evaluate) sits at the upper-right.

Nodes are white cards with 14–18px corners, a fine neutral border, and a short shadow. Show one small colored type label above a neutral node; do not fill the whole node with semantic color. Connectors are thin gray paths with readable direction, indigo for selection, coral for failure, and amber for contract mismatch.

| Component type | Label family |
| --- | --- |
| Client / entry point | blue |
| CDN / cache | cyan |
| API gateway / load balancer | indigo |
| Service / worker | violet |
| Queue / stream | amber |
| Database / storage | green |
| Authentication / security | coral |
| Validation / conditional path | teal |
| Critical risk | red |

## Requirements workspace

Requirements must feel editorial, not form-heavy: a wide canvas, strong title, concise description, a freely jumpable section rail, and layered cards. A decision record should visibly link a graph choice to a requirement or assumption.

```text
Why a queue?
Absorb checkout bursts and protect the notification worker.

Expected contract
OrderCreated v1 → notification worker

Tradeoff
Eventual delivery; requires retry and idempotency handling.
```

## Feedback, score, and accessibility

Feedback is compact and specific. A notification uses a double-framed icon tile, title, one sentence, a thin matching border, and an action only where it helps. Prefer “The order service has no redundant path to its primary datastore” over generic failure copy.

Scores should be inspectable: show the score source, rubric reference, rule ID, and affected graph location. Use Indian rank names with restraint: Aarambh, Jigyasu, Sutradhar, Nirmaata, Shilpkar, Vishwakarma.

Meet WCAG AA contrast, maintain visible keyboard focus, keep common targets at least 40×40px, support reduced motion, and never communicate graph errors or score state by color alone. Motion should be direct and calm: 140–180ms for interaction and 180–240ms for panels; no bouncing or glow loops.
