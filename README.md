# Bernoulli Interactive

ベルヌーイの定理（1D・定常・非圧縮・非粘性）のインタラクティブ可視化。

## 1) 静的版（Cloudflare Pages向け）

- `site/` がそのまま静的サイトです（HTML/JS）。
- Plotly.js をブラウザ側で使って描画します。

ローカルで開く：

```bash
open site/index.html
```

Cloudflare Pages 設定：
- **Build command**: 空（None）
- **Build output directory**: `site`

## 2) Streamlit版（ローカル実行用・任意）

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
streamlit run app.py
```

## Model (textbook)

\(p(x) + \frac{1}{2}\rho v(x)^2 + \rho g z(x) = \mathrm{const}\)

\(v(x) = Q / A(x)\)
