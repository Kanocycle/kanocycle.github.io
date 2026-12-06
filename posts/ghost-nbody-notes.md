> **Ghost Post（占位示例）**：用于预览学术文章的 Markdown 排版、数学公式（KaTeX）与代码块效果，后续可直接替换成正式文章。

## Symplectic Integration for Few-Body Systems

For a gravitational $N$-body system with masses $m_i$ and positions $\mathbf{r}_i$, the equations of motion are

$$\ddot{\mathbf{r}}_i = -G \sum_{j \neq i} m_j \frac{\mathbf{r}_i - \mathbf{r}_j}{\left|\mathbf{r}_i - \mathbf{r}_j\right|^3}.$$

In the homepage hero animation, we integrate the equal-mass figure-eight orbit ($G = 1$, $m_1 = m_2 = m_3 = 1$) using fixed-step **velocity Verlet**:

$$\mathbf{r}(t + \Delta t) = \mathbf{r}(t) + \mathbf{v}(t)\Delta t + \frac{1}{2}\mathbf{a}(t)\Delta t^2,$$

$$\mathbf{v}(t + \Delta t) = \mathbf{v}(t) + \frac{1}{2}\bigl(\mathbf{a}(t) + \mathbf{a}(t + \Delta t)\bigr)\Delta t.$$

### Minimal Step Implementation

```js
function stepThreeBody(bodies, dt = 0.002) {
  const before = accelerations(bodies);
  bodies.forEach((b, i) => {
    b.x += b.vx * dt + 0.5 * before[i].x * dt * dt;
    b.y += b.vy * dt + 0.5 * before[i].y * dt * dt;
  });
  const after = accelerations(bodies);
  bodies.forEach((b, i) => {
    b.vx += 0.5 * (before[i].x + after[i].x) * dt;
    b.vy += 0.5 * (before[i].y + after[i].y) * dt;
  });
}
```

### Why Symplectic?
- Long-term energy drift remains bounded rather than growing secularly.
- Time-reversibility preserves the qualitative structure of periodic orbits.
